// longest blur in pixels on each side of a pixel, and the size of the tiles that find it
export const TILE = 64
export const MAX_SAMPLES = 32

const fullScreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// how far each pixel moved since the last frame, as half the motion in pixels, plus its depth
export const velocityShader = {
  uniforms: {
    previousModelMatrix: { value: null },
    previousViewProjection: { value: null },
    pixelScale: { value: null },
    far: { value: 1 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 previousModelMatrix;
    uniform mat4 previousViewProjection;
    varying vec4 vCurrent;
    varying vec4 vPrevious;
    varying float vDepth;
    void main() {
      vec4 local = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        local = instanceMatrix * local;
      #endif
      vec4 view = modelViewMatrix * local;
      vCurrent = projectionMatrix * view;
      vPrevious = previousViewProjection * previousModelMatrix * local;
      vDepth = -view.z;
      gl_Position = vCurrent;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec2 pixelScale;
    uniform float far;
    varying vec4 vCurrent;
    varying vec4 vPrevious;
    varying float vDepth;
    void main() {
      vec2 motion = (vCurrent.xy / vCurrent.w - vPrevious.xy / vPrevious.w) * pixelScale;
      float len = length(motion);
      if (len > ${TILE.toFixed(1)}) motion *= ${TILE.toFixed(1)} / len;
      gl_FragColor = vec4(motion, vDepth / far, 1.0);
    }
  `,
}

// run twice (across, then down) to get the fastest motion in each TILE x TILE block
export const tileMaxShader = {
  uniforms: {
    tInput: { value: null },
    inputSize: { value: null },
    direction: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    uniform vec2 inputSize;
    uniform vec2 direction;
    void main() {
      vec2 start = floor(gl_FragCoord.xy) * (1.0 + direction * ${(TILE - 1).toFixed(1)});
      vec2 best = vec2(0.0);
      for (int i = 0; i < ${TILE}; i++) {
        vec2 pixel = start + direction * float(i);
        if (pixel.x >= inputSize.x || pixel.y >= inputSize.y) break;
        vec2 motion = texelFetch(tInput, ivec2(pixel), 0).xy;
        if (dot(motion, motion) > dot(best, best)) best = motion;
      }
      gl_FragColor = vec4(best, 0.0, 1.0);
    }
  `,
}

// a blur can reach into the next tile, so each tile also looks at its neighbours
export const neighbourMaxShader = {
  uniforms: {
    tInput: { value: null },
    inputSize: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    uniform vec2 inputSize;
    void main() {
      ivec2 tile = ivec2(gl_FragCoord.xy);
      ivec2 last = ivec2(inputSize) - 1;
      vec2 best = vec2(0.0);
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          vec2 motion = texelFetch(tInput, clamp(tile + ivec2(x, y), ivec2(0), last), 0).xy;
          if (dot(motion, motion) > dot(best, best)) best = motion;
        }
      }
      gl_FragColor = vec4(best, 0.0, 1.0);
    }
  `,
}

// McGuire et al. 2012, "A Reconstruction Filter for Plausible Motion Blur"
export const blurShader = {
  uniforms: {
    tColor: { value: null },
    tVelocity: { value: null },
    tNeighbour: { value: null },
    resolution: { value: null },
    samples: { value: 8 },
    softDepth: { value: 0.01 },
    showVelocity: { value: false },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tColor;
    uniform sampler2D tVelocity;
    uniform sampler2D tNeighbour;
    uniform vec2 resolution;
    uniform int samples;
    uniform float softDepth;
    uniform bool showVelocity;
    varying vec2 vUv;

    float cone(float dist, float len) {
      return clamp(1.0 - dist / len, 0.0, 1.0);
    }

    float cylinder(float dist, float len) {
      return 1.0 - smoothstep(0.95 * len, 1.05 * len, dist);
    }

    // 1 when depth a is in front of depth b
    float inFront(float a, float b) {
      return clamp(1.0 - (a - b) / softDepth, 0.0, 1.0);
    }

    vec3 hue(float h) {
      return clamp(abs(fract(h + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    }

    void main() {
      ivec2 pixel = ivec2(gl_FragCoord.xy);
      vec4 colorX = texture2D(tColor, vUv);
      vec3 velocityX = texelFetch(tVelocity, pixel, 0).xyz;

      if (showVelocity) {
        float speed = length(velocityX.xy) / 32.0;
        float angle = atan(velocityX.y, velocityX.x) / 6.2831853 + 0.5;
        gl_FragColor = vec4(hue(angle) * min(speed * 1.5, 1.0), 1.0);
        return;
      }

      // pixels near the edge of a tile sometimes use the next one, otherwise the tiles show as squares
      vec2 scatter = fract(52.9829189 * fract(vec2(
        dot(gl_FragCoord.yx, vec2(0.06711056, 0.00583715)),
        dot(gl_FragCoord.xy + 37.0, vec2(0.06711056, 0.00583715))))) - 0.5;
      ivec2 tile = ivec2(floor(gl_FragCoord.xy / ${TILE.toFixed(1)} + scatter * 0.6));
      tile = clamp(tile, ivec2(0), textureSize(tNeighbour, 0) - 1);
      vec2 neighbour = texelFetch(tNeighbour, tile, 0).xy;
      float neighbourLen = length(neighbour);
      if (neighbourLen < 0.5) {
        gl_FragColor = colorX;
        return;
      }

      float lenX = max(length(velocityX.xy), 0.5);
      float weight = 1.0 / lenX;
      vec3 sum = colorX.rgb * weight;
      // interleaved gradient noise: shifts the samples per pixel so steps turn into fine grain
      float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
      ivec2 last = ivec2(resolution) - 1;

      for (int i = 0; i < ${MAX_SAMPLES}; i++) {
        if (i >= samples) break;
        float t = mix(-1.0, 1.0, (float(i) + 1.0 + jitter) / (float(samples) + 1.0));
        vec2 offset = neighbour * t;
        float dist = length(offset);
        ivec2 pixelY = clamp(ivec2(gl_FragCoord.xy + offset), ivec2(0), last);
        vec3 velocityY = texelFetch(tVelocity, pixelY, 0).xyz;
        float lenY = max(length(velocityY.xy), 0.5);

        // a sample counts if its own blur reaches this pixel, or this pixel's blur reaches it
        float front = inFront(velocityY.z, velocityX.z);
        float back = inFront(velocityX.z, velocityY.z);
        float alpha = front * cone(dist, lenY) + back * cone(dist, lenX) +
          cylinder(dist, lenY) * cylinder(dist, lenX) * 2.0;

        sum += texelFetch(tColor, pixelY, 0).rgb * alpha;
        weight += alpha;
      }

      gl_FragColor = vec4(sum / weight, 1.0);
    }
  `,
}
