export const fullScreenVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

// where each pixel was in the previous frame (xy, in parts of the screen), how far it is now (z)
// and how far it was then (w). Camera jitter is left out of the motion
export const velocityShader = {
  vertexShader: `
uniform mat4 currentViewProjection;
uniform mat4 previousViewProjection;
uniform mat4 previousModelMatrix;
varying vec4 vCurrent;
varying vec4 vPrevious;
void main() {
  vec4 local = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    local = instanceMatrix * local;
  #endif
  vCurrent = currentViewProjection * modelMatrix * local;
  vPrevious = previousViewProjection * previousModelMatrix * local;
  gl_Position = projectionMatrix * modelViewMatrix * local;
}`,
  fragmentShader: `
uniform float far;
varying vec4 vCurrent;
varying vec4 vPrevious;
void main() {
  vec2 motion = (vCurrent.xy / vCurrent.w - vPrevious.xy / vPrevious.w) * 0.5;
  gl_FragColor = vec4(motion, vCurrent.w / far, vPrevious.w / far);
}`,
}

// very bright pixels would otherwise win every average and flicker
const tone = `
float highest(vec3 c) { return max(c.r, max(c.g, c.b)); }
vec3 toned(vec3 c) { return c / (1.0 + highest(c)); }
vec3 untoned(vec3 c) { return c / max(1.0 - highest(c), 0.001); }`

// the temporal upscaler: adds this frame's few, slightly shifted pixels to what was collected so far.
// rgb is the picture (toned), alpha says how much was collected for that pixel
export const temporalShader = `
uniform sampler2D current;
uniform sampler2D velocity;
uniform sampler2D previousVelocity;
uniform sampler2D history;
uniform vec2 inputSize;
uniform vec2 outputSize;
uniform vec2 jitter;
uniform bool reset;
varying vec2 vUv;
${tone}

// sharper than plain bilinear, so the picture doesn't get blurrier with every move
vec4 sampleHistory(vec2 uv) {
  vec2 position = uv * outputSize;
  vec2 center = floor(position - 0.5) + 0.5;
  vec2 f = position - center;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (center - 1.0) / outputSize;
  vec2 t12 = (center + w2 / w12) / outputSize;
  vec2 t3 = (center + 2.0) / outputSize;
  vec3 sum = texture2D(history, vec2(t12.x, t0.y)).rgb * w12.x * w0.y
    + texture2D(history, vec2(t0.x, t12.y)).rgb * w0.x * w12.y
    + texture2D(history, t12).rgb * w12.x * w12.y
    + texture2D(history, vec2(t3.x, t12.y)).rgb * w3.x * w12.y
    + texture2D(history, vec2(t12.x, t3.y)).rgb * w12.x * w3.y;
  float total = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return vec4(max(sum / total, 0.0), texture2D(history, uv).a);
}

void main() {
  vec2 p = vUv * inputSize;
  vec2 closest = floor(p - jitter);
  float ratio = outputSize.x / inputSize.x;

  vec3 wide = vec3(0.0);
  vec3 narrow = vec3(0.0);
  float wideSum = 0.0;
  float narrowSum = 0.0;
  float best = 0.0;
  vec3 mean = vec3(0.0);
  vec3 squares = vec3(0.0);
  vec4 nearest = vec4(0.0, 0.0, 1e6, 0.0);
  float stir = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 pixel = clamp(closest + vec2(x, y), vec2(0.0), inputSize - 1.0);
      vec3 color = toned(max(texelFetch(current, ivec2(pixel), 0).rgb, 0.0));
      vec2 away = p - (pixel + 0.5 + jitter);
      float weight = exp(-2.29 * dot(away, away));
      // how close this sample is to the center of the output pixel, not the input one
      float close = exp(-2.29 * dot(away, away) * ratio * ratio);
      wide += color * weight;
      wideSum += weight;
      narrow += color * close;
      narrowSum += close;
      best = max(best, close);
      mean += color / 9.0;
      squares += color * color / 9.0;
      // edges move with whatever is in front
      vec4 moved = texelFetch(velocity, ivec2(pixel), 0);
      if (moved.z < nearest.z) nearest = moved;
      vec2 movedBefore = texelFetch(previousVelocity, ivec2(pixel), 0).xy;
      stir = max(stir, max(length(moved.xy * outputSize), length(movedBefore * outputSize)));
    }
  }
  wide /= wideSum;

  vec2 before = vUv - nearest.xy;
  bool known = !reset && all(greaterThan(before, vec2(0.0))) && all(lessThan(before, vec2(1.0)));
  if (known) {
    // if something closer was here before, this was hidden and there's nothing to reuse
    vec2 corner = floor(before * inputSize - 0.5);
    float behind = 0.0;
    for (int i = 0; i < 4; i++) {
      vec2 pixel = clamp(corner + vec2(i % 2, i / 2), vec2(0.0), inputSize - 1.0);
      behind = max(behind, texelFetch(previousVelocity, ivec2(pixel), 0).z);
    }
    known = nearest.w < behind * 1.04 + 0.0005;
  }
  if (!known) {
    gl_FragColor = vec4(wide, 0.15);
    return;
  }

  vec4 old = sampleHistory(before);
  float motion = length(nearest.xy * outputSize);
  // history may only differ from the new frame as much as neighbouring pixels do: no ghosts.
  float freedom = mix(2.0, 1.1, smoothstep(0.0, 1.5, motion));
  vec3 spread = sqrt(max(squares - mean * mean, 0.0)) * freedom + 0.002;
  vec3 offset = old.rgb - mean;
  float outside = highest(abs(offset) / spread);
  if (outside > 1.0) {
    // a line thinner than a pixel is missing from most frames, so where nothing moves old colors
    // fade slowly
    float fade = mix(0.12, 1.0, smoothstep(0.0, 0.2, stir));
    old.rgb = mix(old.rgb, mean + offset / outside, fade);
  }

  float collected = min(old.a, mix(24.0, 8.0, smoothstep(0.0, 3.0, motion)));
  vec3 fresh = narrowSum > 0.001 ? narrow / narrowSum : wide;
  float trust = max(best, 0.01);
  gl_FragColor = vec4(
    (old.rgb * collected + fresh * trust) / (collected + trust),
    collected + trust
  );
}`

export const untoneShader = `
uniform sampler2D image;
varying vec2 vUv;
${tone}
void main() {
  gl_FragColor = vec4(untoned(texture2D(image, vUv).rgb), 1.0);
}`

// stands for the lighting of a big game: the same amount of work for every drawn pixel.
// The result is thrown away
export const loadShader = `
uniform int steps;
void main() {
  vec2 value = gl_FragCoord.xy * 0.01;
  for (int i = 0; i < steps; i++) value = fract(sin(value.yx * 12.9898 + 0.137) * 43.5453);
  gl_FragColor = vec4(value, 0.0, 1.0);
}`

// AMD FidelityFX FSR 1, first part (EASU): finds the direction of the edge at each pixel
// and averages 12 neighbours along it
export const spatialShader = `
uniform sampler2D image;
uniform vec2 inputSize;
varying vec2 vUv;

float luma(vec3 c) { return c.g + 0.5 * (c.r + c.b); }

void findEdge(inout vec2 direction, inout float strength, float weight,
  float top, float left, float middle, float right, float bottom) {
  vec2 across = vec2(right - left, bottom - top);
  vec2 largest = vec2(
    max(abs(right - middle), abs(middle - left)),
    max(abs(bottom - middle), abs(middle - top))
  );
  vec2 clean = clamp(abs(across) / max(largest, 1e-5), 0.0, 1.0);
  direction += across * weight;
  strength += dot(clean * clean, vec2(weight));
}

void addTap(inout vec3 color, inout float total, vec2 offset, vec2 direction, vec2 stretch,
  float lobe, float limit, vec3 tap) {
  vec2 v = vec2(dot(offset, direction), dot(offset, vec2(-direction.y, direction.x))) * stretch;
  float d = min(dot(v, v), limit);
  float base = 0.4 * d - 1.0;
  float window = lobe * d - 1.0;
  float weight = (1.5625 * base * base - 0.5625) * window * window;
  color += tap * weight;
  total += weight;
}

vec3 at(ivec2 p) {
  return texelFetch(image, clamp(p, ivec2(0), ivec2(inputSize) - 1), 0).rgb;
}

void main() {
  vec2 position = vUv * inputSize - 0.5;
  ivec2 o = ivec2(floor(position));
  vec2 f = fract(position);
  //   b c
  // e f g h
  // i j k l
  //   n o
  vec3 b = at(o + ivec2(0, -1)), c = at(o + ivec2(1, -1));
  vec3 e = at(o + ivec2(-1, 0)), ff = at(o), g = at(o + ivec2(1, 0)), h = at(o + ivec2(2, 0));
  vec3 i = at(o + ivec2(-1, 1)), j = at(o + ivec2(0, 1)), k = at(o + ivec2(1, 1)), l = at(o + ivec2(2, 1));
  vec3 n = at(o + ivec2(0, 2)), q = at(o + ivec2(1, 2));
  float fl = luma(ff), gl = luma(g), jl = luma(j), kl = luma(k);

  vec2 direction = vec2(0.0);
  float strength = 0.0;
  findEdge(direction, strength, (1.0 - f.x) * (1.0 - f.y), luma(b), luma(e), fl, gl, jl);
  findEdge(direction, strength, f.x * (1.0 - f.y), luma(c), fl, gl, luma(h), kl);
  findEdge(direction, strength, (1.0 - f.x) * f.y, fl, luma(i), jl, kl, luma(n));
  findEdge(direction, strength, f.x * f.y, gl, jl, kl, luma(l), luma(q));

  float size = dot(direction, direction);
  direction = size < 1.0 / 32768.0 ? vec2(1.0, 0.0) : direction / sqrt(size);
  strength *= 0.5;
  strength *= strength;
  float diagonal = 1.0 / max(abs(direction.x), abs(direction.y));
  vec2 stretch = vec2(1.0 + (diagonal - 1.0) * strength, 1.0 - 0.5 * strength);
  float lobe = 0.5 + (0.25 - 0.04 - 0.5) * strength;
  float limit = 1.0 / lobe;

  vec3 color = vec3(0.0);
  float total = 0.0;
  addTap(color, total, vec2(0.0, -1.0) - f, direction, stretch, lobe, limit, b);
  addTap(color, total, vec2(1.0, -1.0) - f, direction, stretch, lobe, limit, c);
  addTap(color, total, vec2(-1.0, 0.0) - f, direction, stretch, lobe, limit, e);
  addTap(color, total, -f, direction, stretch, lobe, limit, ff);
  addTap(color, total, vec2(1.0, 0.0) - f, direction, stretch, lobe, limit, g);
  addTap(color, total, vec2(2.0, 0.0) - f, direction, stretch, lobe, limit, h);
  addTap(color, total, vec2(-1.0, 1.0) - f, direction, stretch, lobe, limit, i);
  addTap(color, total, vec2(0.0, 1.0) - f, direction, stretch, lobe, limit, j);
  addTap(color, total, vec2(1.0, 1.0) - f, direction, stretch, lobe, limit, k);
  addTap(color, total, vec2(2.0, 1.0) - f, direction, stretch, lobe, limit, l);
  addTap(color, total, vec2(0.0, 2.0) - f, direction, stretch, lobe, limit, n);
  addTap(color, total, vec2(1.0, 2.0) - f, direction, stretch, lobe, limit, q);

  // the four closest pixels set the limits, so edges don't get halos
  vec3 low = min(min(ff, g), min(j, k));
  vec3 high = max(max(ff, g), max(j, k));
  gl_FragColor = vec4(clamp(color / total, low, high), 1.0);
}`

// FSR 1, second part (RCAS): sharpens as much as it can without going past black or white
export const sharpenShader = `
uniform sampler2D image;
uniform float sharpness;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  ivec2 last = textureSize(image, 0) - 1;
  vec3 e = texelFetch(image, p, 0).rgb;
  vec3 b = texelFetch(image, max(p - ivec2(0, 1), ivec2(0)), 0).rgb;
  vec3 d = texelFetch(image, max(p - ivec2(1, 0), ivec2(0)), 0).rgb;
  vec3 f = texelFetch(image, min(p + ivec2(1, 0), last), 0).rgb;
  vec3 h = texelFetch(image, min(p + ivec2(0, 1), last), 0).rgb;
  vec3 low = min(min(b, d), min(f, h));
  vec3 high = max(max(b, d), max(f, h));
  vec3 toBlack = min(low, e) / max(4.0 * high, 1e-4);
  vec3 toWhite = (1.0 - max(high, e)) / min(4.0 * low - 4.0, -1e-4);
  vec3 lobes = max(-toBlack, toWhite);
  float lobe = max(-0.1875, min(max(lobes.r, max(lobes.g, lobes.b)), 0.0)) * sharpness;
  gl_FragColor = vec4(((b + d + f + h) * lobe + e) / (4.0 * lobe + 1.0), 1.0);
}`

// view: 0 = finished picture, 1 = the pixels that were really drawn, 2 = motion.
// The magnifier shows the drawn pixels on the left and the finished ones on the right
export const screenShader = (margin, boxSize) => `
uniform sampler2D drawn;
uniform sampler2D finished;
uniform sampler2D velocity;
uniform int view;
uniform vec2 outputSize;
uniform bool loupe;
uniform vec2 corner;
uniform float box;
uniform float gap;
uniform float pixels;

bool inside(vec2 p, float size) {
  return all(greaterThanEqual(p, vec2(0.0))) && all(lessThan(p, vec2(size)));
}
vec4 drawnAt(vec2 pixel) {
  vec2 size = vec2(textureSize(drawn, 0));
  return texelFetch(drawn, ivec2((pixel + 0.5) / outputSize * size), 0);
}
vec4 finishedAt(vec2 pixel) {
  return texture2D(finished, (pixel + 0.5) / outputSize);
}
vec4 motionAt(vec2 pixel) {
  vec2 motion = texture2D(velocity, (pixel + 0.5) / outputSize).xy * outputSize;
  float speed = length(motion);
  float angle = atan(motion.y, motion.x);
  vec3 hue = 0.5 + 0.5 * cos(angle - vec3(0.0, 2.094, 4.189));
  return vec4(mix(vec3(0.07), hue, clamp(sqrt(speed / 1.5), 0.0, 1.0)), 1.0);
}

void main() {
  vec2 here = floor(gl_FragCoord.xy);
  gl_FragColor = view == 1 ? drawnAt(here) : view == 2 ? motionAt(here) : finishedAt(here);
  if (!loupe) return;

  float margin = ${margin}.0 * box / ${boxSize}.0;
  vec2 p = gl_FragCoord.xy - vec2(outputSize.x - margin - 2.0 * box - gap, margin);
  vec2 q = p - vec2(box + gap, 0.0);
  if (inside(p, box)) {
    gl_FragColor = drawnAt(corner + floor(p / box * pixels));
  } else if (inside(q, box)) {
    gl_FragColor = finishedAt(corner + floor(q / box * pixels));
  } else {
    vec2 r = gl_FragCoord.xy - corner;
    if (inside(r + 4.0, pixels + 8.0) && !inside(r, pixels)) {
      gl_FragColor = vec4(vec3(inside(r + 2.0, pixels + 4.0) ? 1.0 : 0.0), 1.0);
    }
  }
}`
