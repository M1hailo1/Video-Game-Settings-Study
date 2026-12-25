const fullScreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const viewPosition = /* glsl */ `
  uniform sampler2D tDepth;
  uniform mat4 unproject;
  // depth is stored at pixel centres. Using any other spot makes flat floors look bumpy
  vec2 pixelCentre(vec2 uv) {
    vec2 size = vec2(textureSize(tDepth, 0));
    return (floor(clamp(uv, 0.0, 0.9999) * size) + 0.5) / size;
  }
  vec3 viewPosition(vec2 anywhere) {
    vec2 uv = pixelCentre(anywhere);
    vec4 point = unproject * vec4(vec3(uv, textureLod(tDepth, uv, 0.0).x) * 2.0 - 1.0, 1.0);
    return point.xyz / point.w;
  }
`

// every method gets the same number of depth reads: rays * steps (GTAO looks both ways along a ray)
export const QUALITY = {
  low: { samples: 8, hbao: [4, 2], gtao: [2, 2] },
  medium: { samples: 16, hbao: [4, 4], gtao: [2, 4] },
  high: { samples: 32, hbao: [8, 4], gtao: [4, 4] },
}
export const METHODS = ['ssao', 'hbao', 'gtao']

export const occlusionShader = {
  uniforms: {
    tDepth: { value: null },
    tNormal: { value: null },
    unproject: { value: null },
    project: { value: null },
    radius: { value: 0.5 },
    method: { value: 0 },
    samples: { value: 16 },
    rays: { value: 4 },
    steps: { value: 4 },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    ${viewPosition}
    uniform sampler2D tNormal;
    uniform mat4 project;
    uniform float radius;
    uniform int method;
    uniform int samples;
    uniform int rays;
    uniform int steps;
    varying vec2 vUv;

    const float PI = 3.14159265;
    const float GOLDEN_ANGLE = 2.39996323;

    bool outside(vec2 uv) {
      return any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)));
    }

    // random points in a half sphere above the surface: how many ended up behind something?
    float ssao(vec3 P, vec3 N, float R, vec2 noise) {
      vec3 side = normalize(abs(N.z) < 0.9 ? cross(N, vec3(0.0, 0.0, 1.0)) : cross(N, vec3(1.0, 0.0, 0.0)));
      vec3 up = cross(N, side);
      float bias = 0.012 - P.z * 0.0015;
      float hidden = 0.0;
      for (int i = 0; i < samples; i++) {
        float t = (float(i) + noise.y) / float(samples);
        float angle = float(i) * GOLDEN_ANGLE + noise.x * 2.0 * PI;
        float height = 1.0 - fract(t * 5.0 + 0.1) * 0.95;
        float flatPart = sqrt(1.0 - height * height);
        vec3 direction = side * cos(angle) * flatPart + up * sin(angle) * flatPart + N * height;
        // more points close by, where contact matters most
        vec3 point = P + direction * R * mix(0.1, 1.0, t * t);
        vec4 clip = project * vec4(point, 1.0);
        vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
        if (outside(uv)) continue;
        float surface = viewPosition(uv).z;
        // something far in front isn't touching this surface
        float near = smoothstep(0.0, 1.0, R / max(abs(P.z - surface), 1e-4));
        hidden += step(point.z + bias, surface) * near;
      }
      return 1.0 - hidden / float(samples);
    }

    // walks along each direction and keeps the steepest slope found so far, the horizon
    float hbao(vec3 P, vec3 N, float R, vec2 reach, vec2 noise) {
      vec3 V = normalize(-P);
      float hidden = 0.0;
      for (int i = 0; i < rays; i++) {
        float angle = (float(i) + noise.x) / float(rays) * 2.0 * PI;
        vec2 direction = vec2(cos(angle), sin(angle));
        // small angles above the surface itself don't count, or flat walls would darken themselves
        vec3 along = normalize(vec3(direction, 0.0) - dot(direction, V.xy) * V);
        float tangent = atan(-dot(N, along) / max(dot(N, V), 0.05)) + 0.1;
        float horizon = sin(min(tangent, PI / 2.0));
        for (int j = 0; j < steps; j++) {
          vec2 uv = vUv + direction * reach * (float(j) + 0.1 + noise.y * 0.9) / float(steps);
          if (outside(uv)) break;
          vec3 delta = viewPosition(uv) - P;
          float distance = length(delta);
          float height = dot(delta, V) / max(distance, 1e-4);
          if (distance > R || height <= horizon) continue;
          float falloff = 1.0 - (distance * distance) / (R * R);
          hidden += (height - horizon) * falloff;
          horizon = height;
        }
      }
      return 1.0 - hidden / float(rays);
    }

    float arc(float horizon, float normal) {
      return (cos(normal) + 2.0 * horizon * sin(normal) - cos(2.0 * horizon - normal)) * 0.25;
    }

    // based on "Practical Realtime Strategies for Accurate Indirect Occlusion" (Jimenez, 2016):
    // finds the horizon on both sides, then calculates exactly how much light fits between them
    float gtao(vec3 P, vec3 N, float R, vec2 reach, vec2 noise) {
      vec3 V = normalize(-P);
      float visible = 0.0;
      for (int i = 0; i < rays; i++) {
        float angle = (float(i) + noise.x) / float(rays) * PI;
        vec2 direction = vec2(cos(angle), sin(angle));
        vec3 along = vec3(direction, 0.0) - dot(direction, V.xy) * V;
        vec3 axis = normalize(cross(along, V));
        vec3 projected = N - axis * dot(N, axis);
        float size = max(length(projected), 1e-4);
        float normal = sign(dot(along, projected)) * acos(clamp(dot(projected, V) / size, -1.0, 1.0));
        vec2 lowest = vec2(cos(normal + PI / 2.0), cos(normal - PI / 2.0));
        vec2 horizon = lowest;
        for (int j = 0; j < steps; j++) {
          float t = (float(j) + 0.1 + noise.y * 0.9) / float(steps);
          for (int k = 0; k < 2; k++) {
            vec2 uv = vUv + direction * reach * t * t * (k == 0 ? 1.0 : -1.0);
            if (outside(uv)) continue;
            vec3 delta = viewPosition(uv) - P;
            float distance = length(delta);
            if (distance < 1e-4) continue;
            float falloff = 1.0 - smoothstep(0.4, 1.0, distance / R);
            float height = mix(lowest[k], dot(delta / distance, V), falloff);
            horizon[k] = max(horizon[k], height);
          }
        }
        vec2 angles = acos(clamp(horizon, -1.0, 1.0));
        visible += size * (arc(-angles.y, normal) + arc(angles.x, normal));
      }
      return visible / float(rays);
    }

    void main() {
      vec3 P = viewPosition(vUv);
      vec3 N = normalize(textureLod(tNormal, pixelCentre(vUv), 0.0).xyz * 2.0 - 1.0);
      ivec2 pixel = ivec2(gl_FragCoord.xy);
      // a pattern that repeats every 4 x 4 pixels, exactly the area the blur averages
      vec2 noise = vec2(
        (float((((pixel.x + pixel.y) & 3) << 2) + (pixel.x & 3)) + 0.5) / 16.0,
        (float((pixel.y - pixel.x) & 3) + 0.5) / 4.0
      );

      vec2 reach = radius * 0.5 * vec2(project[0][0], project[1][1]) / -P.z;
      // up close the radius would cover the whole screen
      float limit = min(1.0, 0.35 / reach.y);
      reach *= limit;
      float R = radius * limit;

      float light = 1.0;
      if (method == 0) light = ssao(P, N, R, noise);
      if (method == 1) light = hbao(P, N, R, reach, noise);
      if (method == 2) light = gtao(P, N, R, reach, noise);
      gl_FragColor = vec4(clamp(light, 0.0, 1.0), -P.z, 0.0, 1.0);
    }
  `,
}

// averages 4 x 4 neighbours, but only those on the same surface. It also brings half resolution
// back to full size
export const blurShader = {
  uniforms: {
    tInput: { value: null },
    tDepth: { value: null },
    tNormal: { value: null },
    unproject: { value: null },
    blur: { value: true },
    strength: { value: 1 },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    ${viewPosition}
    uniform sampler2D tInput;
    uniform sampler2D tNormal;
    uniform bool blur;
    uniform float strength;
    varying vec2 vUv;

    void main() {
      ivec2 size = textureSize(tInput, 0);
      float light = texelFetch(tInput, min(ivec2(vUv * vec2(size)), size - 1), 0).r;
      if (blur) {
        vec3 P = viewPosition(vUv);
        vec3 N = normalize(textureLod(tNormal, vUv, 0.0).xyz * 2.0 - 1.0);
        ivec2 corner = ivec2(floor(vUv * vec2(size) - 1.5));
        float thickness = 0.015 - P.z * 0.004;
        float sum = light * 0.01;
        float total = 0.01;
        for (int i = 0; i < 16; i++) {
          ivec2 texel = clamp(corner + ivec2(i % 4, i / 4), ivec2(0), size - 1);
          vec2 tap = texelFetch(tInput, texel, 0).rg;
          vec4 far = unproject * vec4(pixelCentre((vec2(texel) + 0.5) / vec2(size)) * 2.0 - 1.0, 1.0, 1.0);
          vec3 Q = far.xyz / far.z * -tap.g;
          float weight = max(0.0, 1.0 - abs(dot(N, Q - P)) / thickness);
          sum += tap.r * weight;
          total += weight;
        }
        light = sum / total;
      }
      gl_FragColor = vec4(vec3(pow(light, strength)), 1.0);
    }
  `,
}

export const showShader = {
  uniforms: { tInput: { value: null } },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    varying vec2 vUv;
    void main() {
      gl_FragColor = vec4(texture2D(tInput, vUv).rgb, 1.0);
    }
  `,
}
