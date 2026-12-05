export const NAME_LIQUID_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const NAME_LIQUID_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexBase;
  uniform sampler2D uTexReveal;
  uniform vec4 uTrail[16]; // xy = uv, z = radius, w = strength (0..1)
  uniform vec2 uAspect;    // (width / height, 1.0)
  uniform float uTime;
  uniform float uIsLight;

  varying vec2 vUv;

  // 2D Simplex Noise for organic liquid boundary warping
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // Smooth minimum (polynomial smin) for viscous metaball blending
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float evaluateLiquidField(vec2 uv) {
    vec2 p = uv * uAspect;
    // Two-octave simplex warp so metaball perimeter flows organically
    float n1 = snoise(p * 4.2 + vec2(uTime * 0.45, -uTime * 0.35));
    float n2 = snoise(p * 9.5 - vec2(uTime * 0.65, uTime * 0.28));
    vec2 warped = p + vec2(n1 * 0.055 + n2 * 0.02, n2 * 0.055 - n1 * 0.02);

    float d = 10.0;
    for (int i = 0; i < 16; i++) {
      vec4 node = uTrail[i];
      if (node.w > 0.005) {
        vec2 c = node.xy * uAspect;
        float r = node.z * node.w;
        float dist = length(warped - c) - r;
        d = smin(d, dist, 0.14);
      }
    }

    // Return 0 outside blob, 1 inside blob with crisp viscous edge
    return 1.0 - smoothstep(-0.025, 0.025, d);
  }

  void main() {
    float mask = evaluateLiquidField(vUv);

    // Compute local gradient of mask for liquid-crystal meniscus refraction
    float eps = 0.0035;
    float mx = evaluateLiquidField(vUv + vec2(eps, 0.0)) - evaluateLiquidField(vUv - vec2(eps, 0.0));
    float my = evaluateLiquidField(vUv + vec2(0.0, eps)) - evaluateLiquidField(vUv - vec2(0.0, eps));
    vec2 grad = vec2(mx, my);

    // Narrow transition band (0.05 < mask < 0.95)
    float edgeBand = smoothstep(0.04, 0.25, mask) * (1.0 - smoothstep(0.75, 0.96, mask));

    // Subtle UV displacement + ±0.004 RGB chromatic dispersion along liquid-crystal boundary
    vec2 disp = grad * 0.028 * edgeBand;
    vec2 uvR = clamp(vUv + disp + vec2(0.004, 0.0) * edgeBand, 0.0, 1.0);
    vec2 uvG = clamp(vUv + disp, 0.0, 1.0);
    vec2 uvB = clamp(vUv + disp - vec2(0.004, 0.0) * edgeBand, 0.0, 1.0);

    vec4 baseR = texture2D(uTexBase, uvR);
    vec4 baseG = texture2D(uTexBase, uvG);
    vec4 baseB = texture2D(uTexBase, uvB);
    vec4 baseSample = vec4(baseR.r, baseG.g, baseB.b, max(baseG.a, max(baseR.a, baseB.a) * edgeBand));

    vec4 revR = texture2D(uTexReveal, uvR);
    vec4 revG = texture2D(uTexReveal, uvG);
    vec4 revB = texture2D(uTexReveal, uvB);
    vec4 revealSample = vec4(revR.r, revG.g, revB.b, max(revG.a, max(revR.a, revB.a) * edgeBand));

    vec4 outColor = mix(baseSample, revealSample, mask);

    // Subtle specular liquid-crystal meniscus catchlight along the transition edge
    vec3 rimHighlight = mix(
      vec3(0.955, 0.945, 0.915),
      vec3(0.851, 0.365, 0.224),
      uIsLight * 0.65
    );
    outColor.rgb = mix(outColor.rgb, rimHighlight, edgeBand * 0.22 * outColor.a);

    if (outColor.a < 0.01) discard;
    gl_FragColor = outColor;
  }
`;
