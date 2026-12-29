export const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

export const REACH = 170 // metres of fog in front of the camera

const distanceTools = /* glsl */ `
uniform sampler2D tDepth;
uniform mat4 unproject;
vec3 viewPosition(vec2 uv) {
  vec4 point = unproject * vec4(vec3(uv, textureLod(tDepth, uv, 0.0).x) * 2.0 - 1.0, 1.0);
  return point.xyz / point.w;
}`

export const copyShader = /* glsl */ `
uniform sampler2D image;
varying vec2 vUv;
void main() { gl_FragColor = vec4(texture2D(image, vUv).rgb, 1.0); }`

// makes the things a frame is built from visible: 0 colors before tone mapping, 1 finished colors,
// 2 directions, 3 distance, 4 corner shadows
export const inspectShader = /* glsl */ `
${distanceTools}
uniform sampler2D image;
uniform int kind;
varying vec2 vUv;
void main() {
  vec3 color = texture2D(image, vUv).rgb;
  if (kind == 0) color = sRGBTransferOETF(vec4(clamp(color, 0.0, 1.0), 1.0)).rgb;
  if (kind == 3) color = vec3(exp(-length(viewPosition(vUv)) / 32.0));
  // nothing was calculated for the sky
  if (kind == 4) color = textureLod(tDepth, vUv, 0.0).x == 1.0 ? vec3(1.0) : color.rrr;
  gl_FragColor = vec4(color, 1.0);
}`

// a shadow map only answers "is this point closer than what you saw?", so the distance is guessed
// by halving, like in the game of higher or lower
export const shadowMapShader = /* glsl */ `
uniform sampler2DShadow map;
uniform float aspect;
varying vec2 vUv;
void main() {
  vec2 spot = (vUv - 0.5) * vec2(max(aspect, 1.0), max(1.0 / aspect, 1.0)) + 0.5;
  float near = 0.0;
  float far = 1.0;
  for (int i = 0; i < 9; i++) {
    float middle = (near + far) * 0.5;
    if (texture(map, vec3(spot, middle)) > 0.5) near = middle;
    else far = middle;
  }
  bool outside = any(lessThan(spot, vec2(0.0))) || any(greaterThan(spot, vec2(1.0)));
  gl_FragColor = vec4(vec3(outside ? 0.03 : 1.0 - smoothstep(0.05, 0.8, near)), 1.0);
}`

// the same thickness everywhere, so it only depends on how far something is
export const plainFogShader = /* glsl */ `
${distanceTools}
uniform sampler2D image;
uniform vec3 fogColor;
uniform float density;
varying vec2 vUv;
void main() {
  float clear = exp(-density * min(length(viewPosition(vUv)), ${REACH}.0));
  gl_FragColor = vec4(mix(fogColor, texture2D(image, vUv).rgb, clear), 1.0);
}`

// walks through the fog and asks at every step whether the sun reaches that spot
export const marchShader = /* glsl */ `
${distanceTools}
uniform mat4 cameraWorld;
uniform int steps;
uniform float density;
uniform float time;
uniform vec3 fogColor;
uniform vec3 sunColor;
uniform vec3 sunDirection;
uniform sampler2DShadow sunMap;
uniform mat4 sunMatrix;
uniform vec3 firePosition;
uniform vec3 fireColor;
varying vec2 vUv;

float sunlit(vec3 point) {
  vec4 spot = sunMatrix * vec4(point, 1.0);
  spot.xyz /= spot.w;
  if (any(lessThan(spot.xy, vec2(0.0))) || any(greaterThan(spot.xyz, vec3(1.0)))) return 1.0;
  return texture(sunMap, vec3(spot.xy, spot.z - 0.001));
}

void main() {
  vec3 start = cameraWorld[3].xyz;
  vec3 path = mat3(cameraWorld) * viewPosition(vUv);
  float far = length(path);
  vec3 ray = path / far;
  far = min(far, ${REACH}.0);
  // starting every pixel at a different spot turns stripes into grain
  float offset = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));

  // droplets send most of the light onwards, so fog glows around the sun
  float g = 0.72;
  float phase = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * dot(ray, sunDirection), 1.5) * 0.25;

  vec3 light = vec3(0.0);
  float clear = 1.0;
  float before = 0.0;
  for (int i = 0; i < steps; i++) {
    // short steps up close, long ones far away
    float t = (float(i) + offset) / float(steps);
    float end = far * pow((float(i) + 1.0) / float(steps), 1.7);
    vec3 point = start + ray * far * pow(t, 1.7);
    float drift = 0.75 + 0.5 * sin(point.x * 0.11 + time * 0.12) * sin(point.z * 0.13 - time * 0.09);
    float thick = density * (0.16 + 1.5 * exp(-max(point.y, 0.0) / 4.5) * drift);

    vec3 toFire = firePosition - point;
    vec3 here = fogColor + sunColor * phase * sunlit(point) + fireColor / (1.0 + dot(toFire, toFire) * 1.4);
    float passed = exp(-thick * (end - before));
    light += clear * (1.0 - passed) * here;
    clear *= passed;
    before = end;
  }
  gl_FragColor = vec4(light, clear);
}`
