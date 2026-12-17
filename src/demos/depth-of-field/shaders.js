export const BOKEH_SAMPLES = 192

const fullScreenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// stores the circle of confusion (blur radius in pixels, negative in front of focus) next to the colour
export const cocShader = {
  uniforms: {
    tColor: { value: null },
    tDepth: { value: null },
    near: { value: 0.1 },
    far: { value: 100 },
    focus: { value: 5 },
    cocScale: { value: 1 },
    maxCoc: { value: 20 },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    #include <packing>
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform float near;
    uniform float far;
    uniform float focus;
    uniform float cocScale;
    uniform float maxCoc;
    varying vec2 vUv;
    void main() {
      float depth = -perspectiveDepthToViewZ(texture2D(tDepth, vUv).x, near, far);
      // thin lens: the blur grows with the difference between 1/distance and 1/focus
      float coc = clamp((1.0 / focus - 1.0 / depth) * cocScale, -maxCoc, maxCoc);
      gl_FragColor = vec4(texture2D(tColor, vUv).rgb, coc);
    }
  `,
}

export const gaussianShader = {
  uniforms: {
    tInput: { value: null },
    step: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    uniform vec2 step;
    varying vec2 vUv;
    void main() {
      float weights[5] = float[](0.227, 0.195, 0.122, 0.054, 0.016);
      vec4 sum = texture2D(tInput, vUv) * weights[0];
      for (int i = 1; i < 5; i++) {
        sum += texture2D(tInput, vUv + step * float(i)) * weights[i];
        sum += texture2D(tInput, vUv - step * float(i)) * weights[i];
      }
      gl_FragColor = sum;
    }
  `,
}

// the cheap version: one blurred copy, mixed in where the blur should be
export const mixShader = {
  uniforms: {
    tSharp: { value: null },
    tBlurred: { value: null },
    fullBlur: { value: 8 },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tSharp;
    uniform sampler2D tBlurred;
    uniform float fullBlur;
    varying vec2 vUv;
    void main() {
      vec4 sharp = texture2D(tSharp, vUv);
      vec3 blurred = texture2D(tBlurred, vUv).rgb;
      gl_FragColor = vec4(mix(sharp.rgb, blurred, clamp(abs(sharp.a) / fullBlur, 0.0, 1.0)), 1.0);
    }
  `,
}

// a half size copy for the bokeh pass: colours are averaged, but each block keeps the blur of its
// nearest pixel, otherwise a light's edge (half light, half sky) would blur further than the light
export const downsampleShader = {
  uniforms: {
    tInput: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    void main() {
      ivec2 last = textureSize(tInput, 0) - 1;
      ivec2 corner = ivec2(gl_FragCoord.xy) * 2;
      vec3 color = vec3(0.0);
      float coc = 1e4;
      for (int i = 0; i < 4; i++) {
        vec4 texel = texelFetch(tInput, min(corner + ivec2(i % 2, i / 2), last), 0);
        color += texel.rgb * 0.25;
        coc = min(coc, texel.a);
      }
      // the bokeh runs on half size pixels, so the blur radius halves too
      gl_FragColor = vec4(color, coc * 0.5);
    }
  `,
}

// based on Dennis Gustafsson's single-pass bokeh: every pixel gathers samples on a spiral and averages
// the ones whose own blur circle is big enough to reach it. A light then spreads evenly over a disc
// shaped like the sample pattern, like a real lens's bokeh
export const bokehShader = {
  uniforms: {
    tInput: { value: null },
    maxCoc: { value: 20 },
    hexagon: { value: false },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    uniform float maxCoc;
    uniform bool hexagon;
    varying vec2 vUv;

    const float GOLDEN_ANGLE = 2.39996323;
    const float SIXTH = 1.04719755;

    void main() {
      ivec2 last = textureSize(tInput, 0) - 1;
      vec4 center = texelFetch(tInput, ivec2(gl_FragCoord.xy), 0);
      float centerSize = abs(center.a);
      vec3 color = center.rgb;
      float total = 1.0;
      // how far blur reaches into this pixel, including blur spilling over it from in front
      float spread = centerSize;

      for (int i = 0; i < ${BOKEH_SAMPLES}; i++) {
        float t = (float(i) + 0.5) / ${BOKEH_SAMPLES}.0;
        float radius = sqrt(t) * maxCoc;
        float angle = float(i) * GOLDEN_ANGLE;
        // stretching each direction to the hexagon's edge turns the disc into an aperture shape
        float reach = hexagon ? cos(SIXTH / 2.0) / cos(mod(angle, SIXTH) - SIXTH / 2.0) : 1.0;
        vec2 offset = vec2(cos(angle), sin(angle)) * radius * reach;
        vec4 tap = texelFetch(tInput, clamp(ivec2(gl_FragCoord.xy + offset), ivec2(0), last), 0);

        float size = abs(tap.a);
        // a blurry background mustn't spill over a sharp object in front of it
        if (tap.a > center.a) size = clamp(size, 0.0, centerSize * 2.0);
        float reaches = smoothstep(radius - 0.5, radius + 0.5, size);
        if (tap.a < center.a) spread = max(spread, size * reaches);
        color += tap.rgb * reaches;
        total += reaches;
      }

      gl_FragColor = vec4(color / total, spread);
    }
  `,
}

// puts the half size bokeh back on the full size image, keeping in-focus pixels crisp
export const bokehMixShader = {
  uniforms: {
    tSharp: { value: null },
    tBokeh: { value: null },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tSharp;
    uniform sampler2D tBokeh;
    varying vec2 vUv;
    void main() {
      vec3 sharp = texture2D(tSharp, vUv).rgb;
      vec4 bokeh = texture2D(tBokeh, vUv);
      gl_FragColor = vec4(mix(sharp, bokeh.rgb, smoothstep(0.25, 1.0, bokeh.a)), 1.0);
    }
  `,
}

export const focusMapShader = {
  uniforms: {
    tInput: { value: null },
    maxCoc: { value: 20 },
  },
  vertexShader: fullScreenVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tInput;
    uniform float maxCoc;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tInput, vUv);
      float amount = clamp(abs(texel.a) / maxCoc, 0.0, 1.0);
      vec3 tint = texel.a < 0.0 ? vec3(1.0, 0.45, 0.1) : vec3(0.15, 0.5, 1.0);
      // a faint copy of the image keeps the scene recognisable
      float luma = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
      gl_FragColor = vec4(tint * amount + vec3(min(luma, 1.0) * 0.15), 1.0);
    }
  `,
}
