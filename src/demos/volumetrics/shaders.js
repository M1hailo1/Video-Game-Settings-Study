const fullScreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const depthTools = /* glsl */ `
  uniform sampler2D tDepth;
  uniform mat4 unproject;
  vec3 viewPosition(vec2 uv) {
    ivec2 size = textureSize(tDepth, 0);
    ivec2 pixel = clamp(ivec2(uv * vec2(size)), ivec2(0), size - 1);
    float depth = texelFetch(tDepth, pixel, 0).x;
    vec2 centre = (vec2(pixel) + 0.5) / vec2(size);
    vec4 point = unproject * vec4(vec3(centre, depth) * 2.0 - 1.0, 1.0);
    return point.xyz / point.w;
  }
`

export const REACH = 36 // metres of fog in front of the camera
export const SHADOWED = 3 // lamp and two headlights
export const OPEN = 3 // two posts and the lure, no shadows
export const LIGHTS = 1 + SHADOWED + OPEN

export const marchShader = {
  uniforms: {
    tDepth: { value: null },
    unproject: { value: null },
    cameraWorld: { value: null },
    steps: { value: 64 },
    noise: { value: true },
    density: { value: 0.05 },
    forward: { value: 0.4 },
    fogColor: { value: null },
    smoke: { value: null },
    moonMap: { value: null },
    lampMap: { value: null },
    leftMap: { value: null },
    rightMap: { value: null },
    moonMatrix: { value: null },
    moonDirection: { value: null },
    moonColor: { value: null },
    spotMatrices: { value: [] },
    spotPositions: { value: [] },
    spotDirections: { value: [] },
    spotColors: { value: [] },
    spotCones: { value: [] },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    ${depthTools}
    const int SHADOWED = ${SHADOWED};
    const int SPOTS = ${SHADOWED + OPEN};
    const float PI = 3.14159265;

    uniform mat4 cameraWorld;
    uniform int steps;
    uniform bool noise;
    uniform float density;
    uniform float forward;
    uniform vec3 fogColor;
    uniform vec4 smoke;
    uniform sampler2DShadow moonMap;
    uniform sampler2DShadow lampMap;
    uniform sampler2DShadow leftMap;
    uniform sampler2DShadow rightMap;
    uniform mat4 moonMatrix;
    uniform vec3 moonDirection;
    uniform vec3 moonColor;
    uniform mat4 spotMatrices[SHADOWED];
    uniform vec3 spotPositions[SPOTS];
    uniform vec3 spotDirections[SPOTS];
    uniform vec3 spotColors[SPOTS];
    uniform vec2 spotCones[SPOTS];
    varying vec2 vUv;

    float visible(sampler2DShadow map, mat4 matrix, vec3 point) {
      vec4 spot = matrix * vec4(point, 1.0);
      spot.xyz /= spot.w;
      if (any(lessThan(spot.xy, vec2(0.0))) || any(greaterThan(spot.xyz, vec3(1.0)))) return 1.0;
      return texture(map, vec3(spot.xy, spot.z - 0.0005));
    }

    // Henyey-Greenstein: how much light keeps going roughly the same way after hitting a droplet
    float phase(float cosine) {
      float g = forward;
      return (1.0 - g * g) / (4.0 * PI * pow(1.0 + g * g - 2.0 * g * cosine, 1.5));
    }

    vec3 spotLight(int i, vec3 point, vec3 ray) {
      vec3 away = point - spotPositions[i];
      float far = length(away);
      vec3 direction = away / far;
      float cone = smoothstep(spotCones[i].x, spotCones[i].y, dot(direction, spotDirections[i]));
      if (cone <= 0.0) return vec3(0.0);
      float light = cone * exp(-density * far) / max(far * far, 0.06);
      if (i == 0) light *= visible(lampMap, spotMatrices[0], point);
      else if (i == 1) light *= visible(leftMap, spotMatrices[1], point);
      else if (i == 2) light *= visible(rightMap, spotMatrices[2], point);
      return spotColors[i] * light * phase(dot(direction, -ray));
    }

    void main() {
      vec3 view = viewPosition(vUv);
      vec3 start = cameraWorld[3].xyz;
      vec3 path = mat3(cameraWorld) * view;
      float far = length(path);
      vec3 ray = path / far;
      far = min(far, ${REACH}.0);

      float stride = far / float(steps);
      // starting every pixel at a different spot turns stripes into grain
      float offset = noise
        ? fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))
        : 0.5;
      float moonPhase = phase(dot(moonDirection, ray));

      vec3 light = vec3(0.0);
      float clear = 1.0;
      for (int i = 0; i < steps; i++) {
        vec3 point = start + ray * stride * (float(i) + offset);
        float thick = density * mix(0.1, 1.0, exp(-max(point.y, 0.0) / 3.5));
        thick += smoke.w * smoothstep(1.3, 0.2, distance(point, smoke.xyz));

        vec3 here = fogColor + moonColor * moonPhase * visible(moonMap, moonMatrix, point);
        for (int s = 0; s < SPOTS; s++) here += spotLight(s, point, ray);

        float passed = exp(-thick * stride);
        light += clear * (1.0 - passed) * here;
        clear *= passed;
      }
      gl_FragColor = vec4(light, clear);
    }
  `,
}

// blurs only between pixels at a similar distance, so the fog doesn't smear over edges
export const blurShader = {
  uniforms: {
    tInput: { value: null },
    tDepth: { value: null },
    unproject: { value: null },
    along: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    ${depthTools}
    uniform sampler2D tInput;
    uniform vec2 along;
    varying vec2 vUv;

    void main() {
      vec2 texel = along / vec2(textureSize(tInput, 0));
      float here = -viewPosition(vUv).z;
      vec4 sum = vec4(0.0);
      float total = 0.0;
      for (int i = -4; i <= 4; i++) {
        vec2 uv = vUv + texel * float(i);
        if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) continue;
        float gap = abs(-viewPosition(uv).z - here) / (0.15 + here * 0.05);
        float weight = exp(-float(i * i) / 10.0 - gap);
        sum += textureLod(tInput, uv, 0.0) * weight;
        total += weight;
      }
      gl_FragColor = sum / total;
    }
  `,
}

export const MODES = ['off', 'plain', 'volumetric']

export const mixShader = {
  uniforms: {
    tColor: { value: null },
    tFog: { value: null },
    tDepth: { value: null },
    unproject: { value: null },
    mode: { value: 0 },
    only: { value: false },
    density: { value: 0.05 },
    fogColor: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    ${depthTools}
    uniform sampler2D tColor;
    uniform sampler2D tFog;
    uniform int mode;
    uniform bool only;
    uniform float density;
    uniform vec3 fogColor;
    varying vec2 vUv;

    // the fog is smaller than the screen: prefer the neighbours that are equally far away
    vec4 enlarge(float here) {
      ivec2 size = textureSize(tFog, 0);
      vec2 spot = vUv * vec2(size) - 0.5;
      ivec2 corner = ivec2(floor(spot));
      vec2 part = fract(spot);
      vec4 sum = vec4(0.0);
      float total = 0.0;
      for (int i = 0; i < 4; i++) {
        ivec2 step = ivec2(i % 2, i / 2);
        ivec2 texel = clamp(corner + step, ivec2(0), size - 1);
        vec2 near = mix(1.0 - part, part, vec2(step));
        float gap = abs(-viewPosition((vec2(texel) + 0.5) / vec2(size)).z - here);
        float weight = near.x * near.y / (0.02 + gap / (0.1 + here * 0.03)) + 1e-5;
        sum += texelFetch(tFog, texel, 0) * weight;
        total += weight;
      }
      return sum / total;
    }

    void main() {
      vec3 color = only ? vec3(0.0) : texture2D(tColor, vUv).rgb;
      vec3 view = viewPosition(vUv);
      vec4 fog = vec4(0.0, 0.0, 0.0, 1.0);
      if (mode == 1) {
        fog.a = exp(-density * min(length(view), ${REACH}.0));
        fog.rgb = fogColor * (1.0 - fog.a);
      }
      if (mode == 2) fog = enlarge(-view.z);
      gl_FragColor = vec4(color * fog.a + fog.rgb, 1.0);
    }
  `,
}
