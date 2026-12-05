export const HERO_REVEAL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const HERO_REVEAL_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uVelocity;
  uniform sampler2D uDensity;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uReducedMotion;
  uniform float uIsLight;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p = rot * p * 2.04;
      a *= 0.5;
    }
    return v;
  }

  float dspBarWaveform(vec2 uv, float centerY, float freqScale, float phaseShift) {
    float cols = 160.0;
    float colId = floor(uv.x * cols);
    float colLocal = fract(uv.x * cols);
    float barMask = smoothstep(0.32, 0.45, colLocal) * (1.0 - smoothstep(0.55, 0.68, colLocal));

    float nx = colId / cols;
    float env = smoothstep(0.28, 0.72, nx) * (1.0 - smoothstep(0.92, 1.0, nx));
    float amp = (0.02 + 0.085 * abs(sin(nx * freqScale + phaseShift) * cos(nx * freqScale * 0.43 - phaseShift * 0.7))) * env;
    amp *= 0.5 + 0.5 * hash21(vec2(colId, floor(phaseShift * 2.0)));

    float distY = abs(uv.y - centerY);
    float yMask = 1.0 - smoothstep(amp - 0.004, amp + 0.004, distY);
    return barMask * yMask;
  }

  void main() {
    float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.5);
    vec2 vel = texture2D(uVelocity, vUv).xy;
    float density = clamp(texture2D(uDensity, vUv).x, 0.0, 1.5);

    vec2 displacedUv = vUv - vel * 0.04;
    vec2 topoCoord = vec2((displacedUv.x - 0.5) * aspect, displacedUv.y - 0.5);

    float slowTime = uTime * (1.0 - uReducedMotion) * 0.055;
    float elevation = fbm(topoCoord * 3.4 + vec2(slowTime, -slowTime * 0.65));

    float contourPhase = fract(elevation * 16.0);
    float contourWidth = fwidth(elevation * 16.0) * 1.35;
    float contourLine = 1.0 - smoothstep(0.0, max(contourWidth, 0.028), min(contourPhase, 1.0 - contourPhase));

    float wavePrimary = dspBarWaveform(displacedUv, 0.48, 34.0, slowTime * 6.0);
    float waveSecondary = dspBarWaveform(displacedUv, 0.22, 46.0, -slowTime * 5.0 + 1.4);

    float rightBias = smoothstep(0.32, 0.92, vUv.x) * 0.22;
    float speed = length(vel);

    // Direct 1:1 cursor-anchored lens so the reveal center aligns strictly with the cursor
    vec2 ptrDelta = vUv - uPointer;
    ptrDelta.x *= aspect;
    float ptrDist = length(ptrDelta);
    float cursorCore = exp(-(ptrDist * ptrDist) / 0.014) * uPointerActive;

    float reveal = clamp(rightBias + density * 0.85 + speed * 0.45 + cursorCore * 0.72, 0.0, 1.0);

    vec3 bgDark = vec3(0.0431, 0.0431, 0.0471);    // #0B0B0C
    vec3 bgLight = vec3(0.9569, 0.9529, 0.9373);  // #F4F3EF
    vec3 bgColor = mix(bgDark, bgLight, uIsLight);

    vec3 inkDark = vec3(0.949, 0.941, 0.922);     // #F2F0EB
    vec3 inkLight = vec3(0.0706, 0.0706, 0.0784); // #121214
    vec3 archivalInk = mix(inkDark, inkLight, uIsLight);

    vec3 terracotta = vec3(0.851, 0.365, 0.224);  // #D95D39

    vec3 color = bgColor;
    float rippleShade = clamp(speed * 0.3 + density * 0.05 + cursorCore * 0.06, 0.0, 0.14);
    color += mix(vec3(rippleShade * 0.22), vec3(-rippleShade * 0.12), uIsLight);

    float lineStrength = mix(1.0, 1.25, uIsLight);
    color = mix(color, archivalInk, contourLine * reveal * 0.28 * lineStrength);
    color = mix(color, archivalInk, wavePrimary * reveal * 0.34 * lineStrength);
    color = mix(color, archivalInk, waveSecondary * clamp(density * 0.85 + cursorCore * 0.65 + rightBias * 0.6, 0.0, 1.0) * 0.22 * lineStrength);

    float ridgeAccent = contourLine * smoothstep(0.35, 0.95, speed + density * 0.45 + cursorCore * 0.55);
    color = mix(color, terracotta, ridgeAccent * mix(0.45, 0.74, uIsLight));

    float grain = (hash21(vUv * uResolution + fract(uTime * 17.0)) - 0.5) * 0.015;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;
