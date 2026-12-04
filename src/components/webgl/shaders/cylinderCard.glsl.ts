export const CYLINDER_CARD_VERTEX = /* glsl */ `
  uniform float uRadius;
  uniform float uBendStrength;
  uniform float uHover;
  uniform float uActive;
  uniform float uVelocity;

  varying vec2 vUv;
  varying float vFacing;

  void main() {
    vUv = uv;

    // Scale up centered active card smoothly (1.05x) and push inactive cards back
    float scaleFactor = mix(0.95, 1.05, uActive);
    vec3 pos = position * vec3(scaleFactor, scaleFactor, 1.0);

    // Bend local plane X along cylindrical arc centered at -uRadius on Z
    float angle = (pos.x / max(uRadius, 0.001)) * uBendStrength;
    float curvedX = sin(angle) * uRadius;
    float curvedZ = (cos(angle) - 1.0) * uRadius;

    pos.x = mix(pos.x, curvedX, uBendStrength);
    pos.z += curvedZ + mix(-0.28, 0.1, uActive) + uHover * 0.05;
    pos.y += sin(uv.x * 3.14159) * uVelocity * 0.014;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vec3 normalWorld = normalize(mat3(modelMatrix) * vec3(sin(angle), 0.0, cos(angle)));
    vFacing = clamp(normalWorld.z, 0.0, 1.0);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const CYLINDER_CARD_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uTime;
  uniform float uActive;
  uniform vec2 uCardAspect;

  varying vec2 vUv;
  varying float vFacing;

  float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
    return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
  }

  vec4 sampleBlurredCard(vec2 uv, float blurStrength) {
    if (blurStrength <= 0.001) {
      return texture2D(uTexture, uv);
    }

    vec2 radius = vec2(blurStrength / max(uCardAspect.x, 1.0), blurStrength);
    vec4 acc = texture2D(uTexture, uv) * 0.16;

    vec2 r1 = radius * 0.48;
    acc += texture2D(uTexture, clamp(uv + vec2(r1.x, 0.0), 0.002, 0.998)) * 0.09;
    acc += texture2D(uTexture, clamp(uv - vec2(r1.x, 0.0), 0.002, 0.998)) * 0.09;
    acc += texture2D(uTexture, clamp(uv + vec2(0.0, r1.y), 0.002, 0.998)) * 0.09;
    acc += texture2D(uTexture, clamp(uv - vec2(0.0, r1.y), 0.002, 0.998)) * 0.09;

    float d = 0.7071;
    acc += texture2D(uTexture, clamp(uv + vec2(radius.x, 0.0), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv - vec2(radius.x, 0.0), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv + vec2(0.0, radius.y), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv - vec2(0.0, radius.y), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv + vec2(radius.x * d, radius.y * d), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv + vec2(-radius.x * d, radius.y * d), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv + vec2(radius.x * d, -radius.y * d), 0.002, 0.998)) * 0.06;
    acc += texture2D(uTexture, clamp(uv + vec2(-radius.x * d, -radius.y * d), 0.002, 0.998)) * 0.06;

    return acc;
  }

  void main() {
    // Aspect-corrected rounded corners SDF
    vec2 centered = (vUv - 0.5) * uCardAspect;
    vec2 halfSize = 0.5 * uCardAspect;
    float cornerRadius = 0.032;
    float dist = roundedBoxSDF(centered, halfSize, cornerRadius);
    if (dist > 0.0) discard;

    // Anti-aliased outer alpha
    float edgeAlpha = 1.0 - smoothstep(-0.004, 0.0, dist);

    // Active front card stays 100% sharp; flanking & rear cards blur smoothly
    float offFocus = 1.0 - smoothstep(0.6, 0.98, uActive);
    float blurRadius = offFocus * 0.015;

    vec4 tex = sampleBlurredCard(vUv, blurRadius);
    vec3 col = tex.rgb;

    // Subtle 1px hairline border following rounded SDF
    float borderMask = (1.0 - smoothstep(0.0, 0.004, abs(dist + 0.002)));
    vec3 inactiveHairline = vec3(0.24, 0.236, 0.228);
    vec3 activeHairline = vec3(0.38, 0.36, 0.33);
    vec3 terracotta = vec3(0.851, 0.365, 0.224);

    vec3 borderCol = mix(inactiveHairline, mix(activeHairline, terracotta, uHover * 0.75), uActive);
    col = mix(col, borderCol, borderMask * 0.85);

    // Keep flanking cards visible (~55-65% brightness) while hero front card shines at 100%
    float depthShade = mix(0.55, 1.0, smoothstep(0.02, 0.84, vFacing));
    col *= depthShade;

    gl_FragColor = vec4(col, edgeAlpha);
  }
`;
