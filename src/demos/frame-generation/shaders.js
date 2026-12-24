// moves every motion vector to where its surface is at the moment between the two frames.
// One point per 2 x 2 pixels, the closest surface wins. Where nothing lands z stays 0
export const splatShader = {
  vertexShader: `
uniform sampler2D motion;
uniform float phase;
flat varying vec4 vMotion;
void main() {
  ivec2 size = textureSize(motion, 0);
  int columns = size.x / 2;
  ivec2 corner = ivec2(gl_VertexID % columns, gl_VertexID / columns) * 2;
  ivec2 pixel = corner;
  vMotion = texelFetch(motion, corner, 0);
  for (int i = 1; i < 4; i++) {
    ivec2 other = corner + ivec2(i % 2, i / 2);
    vec4 candidate = texelFetch(motion, other, 0);
    if (candidate.z < vMotion.z) {
      vMotion = candidate;
      pixel = other;
    }
  }
  vec2 place = (vec2(pixel) + 0.5) / vec2(size) - vMotion.xy * (1.0 - phase);
  gl_Position = vec4(place * 2.0 - 1.0, mix(vMotion.w, vMotion.z, phase) * 2.0 - 1.0, 1.0);
  gl_PointSize = 1.5;
}`,
  fragmentShader: `
flat varying vec4 vMotion;
void main() { gl_FragColor = vMotion; }`,
}

// builds the frame between two drawn ones: finds where each pixel was before and where it will
// be after, and mixes the two colors
export const generateShader = `
uniform sampler2D before;
uniform sampler2D after;
uniform sampler2D beforeMotion;
uniform sampler2D afterMotion;
uniform sampler2D field;
uniform float phase;
varying vec2 vUv;

bool inside(vec2 p) { return all(greaterThan(p, vec2(0.0))) && all(lessThan(p, vec2(1.0))); }

// the color is useless if something closer covered that place
bool visible(sampler2D motion, vec2 p, float expected) {
  return inside(p) && texture2D(motion, p).z > expected * 0.93;
}

void main() {
  ivec2 size = textureSize(field, 0);
  ivec2 cell = ivec2(vUv * vec2(size));
  vec4 motion = texelFetch(field, cell, 0);
  bool guessed = false;
  if (motion.z == 0.0) {
    // nothing in the later frame says how this place moves, so ask the surroundings.
    // The farthest neighbour is most likely the background that was uncovered
    for (int radius = 1; radius <= 64 && motion.z == 0.0; radius *= 2) {
      int found = 0;
      for (int i = 0; i < 9; i++) {
        ivec2 p = cell + (ivec2(i % 3, i / 3) - 1) * radius;
        if (any(lessThan(p, ivec2(0))) || any(greaterThanEqual(p, size))) continue;
        vec4 other = texelFetch(field, p, 0);
        if (other.z == 0.0) continue;
        found++;
        if (other.z > motion.z) motion = other;
      }
      // a lone gap between stretched points isn't an uncovered place
      guessed = radius > 1 || found < 4;
    }
  }

  vec2 from = vUv - motion.xy * phase;
  vec2 to = vUv + motion.xy * (1.0 - phase);
  vec3 old = texture2D(before, from).rgb;
  vec3 next = texture2D(after, to).rgb;
  bool hasOld = guessed ? inside(from) : visible(beforeMotion, from, motion.w);
  bool hasNext = !(guessed && hasOld) && visible(afterMotion, to, motion.z);
  float share = hasOld == hasNext ? phase : hasNext ? 1.0 : 0.0;
  gl_FragColor = vec4(mix(old, next, share), 1.0);
}`

// view: 0 = the picture, 1 = motion, 2 = difference from the frame that should have been there
export const screenShader = `
uniform sampler2D image;
uniform sampler2D truth;
uniform sampler2D motion;
uniform int view;
varying vec2 vUv;

vec3 heat(float x) {
  return clamp(vec3(x * 3.0, x * 3.0 - 1.0, x * 3.0 - 2.0), 0.0, 1.0);
}

void main() {
  vec3 color = texture2D(image, vUv).rgb;
  if (view == 1) {
    vec4 moved = texture2D(motion, vUv);
    float speed = length(moved.xy * vec2(textureSize(image, 0)));
    float angle = atan(moved.y, moved.x);
    vec3 hue = 0.5 + 0.5 * cos(angle - vec3(0.0, 2.094, 4.189));
    color = mix(vec3(0.07), hue, clamp(sqrt(speed / 60.0), 0.0, 1.0));
    if (moved.z == 0.0) color = vec3(1.0);
  } else if (view == 2) {
    vec3 off = abs(color - texture2D(truth, vUv).rgb);
    float error = max(off.r, max(off.g, off.b));
    float gray = dot(color, vec3(0.3, 0.6, 0.1)) * 0.22;
    color = mix(vec3(gray), heat(error * 2.0), smoothstep(0.05, 0.2, error));
  }
  gl_FragColor = vec4(color, 1.0);
}`

// the interface goes over a finished picture, so its colors must stay as they are
export const hudShader = {
  vertexShader: `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
  fragmentShader: `
uniform sampler2D image;
varying vec2 vUv;
void main() { gl_FragColor = texture2D(image, vUv); }`,
}
