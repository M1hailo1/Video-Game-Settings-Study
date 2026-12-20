// keeps only what is brighter than the screen can show, at a quarter of the size
export const brightShader = `
uniform sampler2D image;
uniform vec2 texel;
varying vec2 vUv;
void main() {
  vec3 color = texture2D(image, vUv + texel * vec2(-1.0, -1.0)).rgb
    + texture2D(image, vUv + texel * vec2(1.0, -1.0)).rgb
    + texture2D(image, vUv + texel * vec2(-1.0, 1.0)).rgb
    + texture2D(image, vUv + texel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(min(max(color / 4.0 - 1.4, 0.0), 12.0), 1.0);
}`

// copies of the bright parts, scaled around the center of the screen.
// Reading at p * s puts a light's copy at 1 / s of its place; a negative s flips it to the other side
export const ghostShader = `
uniform sampler2D image;
varying vec2 vUv;

vec3 read(vec2 p) {
  // fades out near the borders, so copies don't end in a straight line
  vec2 edge = smoothstep(0.5, 0.38, abs(p));
  return texture2D(image, p + 0.5).rgb * edge.x * edge.y;
}

vec3 readColors(vec2 p, float spread) {
  return vec3(read(p * (1.0 - spread)).r, read(p).g, read(p * (1.0 + spread)).b);
}

void main() {
  vec2 p = vUv - 0.5;
  vec3 sum = vec3(0.0);
  sum += readColors(p * -1.0, 0.008) * vec3(0.07, 0.05, 0.03);
  sum += readColors(p * -0.62, 0.012) * vec3(0.02, 0.05, 0.06);
  sum += readColors(p * -1.9, 0.02) * vec3(0.10, 0.04, 0.10);
  sum += readColors(p * -0.4, 0.015) * vec3(0.02, 0.035, 0.02);
  sum += readColors(p * 1.8, 0.02) * vec3(0.04, 0.09, 0.04);
  sum += readColors(p * 2.8, 0.02) * vec3(0.12, 0.07, 0.03);
  gl_FragColor = vec4(sum, 1.0);
}`

export const blurShader = `
uniform sampler2D image;
uniform vec2 direction;
varying vec2 vUv;
void main() {
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = -6; i <= 6; i++) {
    float weight = exp(-float(i * i) / 14.0);
    sum += texture2D(image, vUv + direction * float(i)).rgb * weight;
    total += weight;
  }
  gl_FragColor = vec4(sum / total, 1.0);
}`

// run four times with a growing step, so few reads reach across the whole screen
export const streakShader = `
uniform sampler2D image;
uniform vec2 texel;
uniform float reach;
uniform bool first;
varying vec2 vUv;

vec3 read(vec2 uv) {
  vec3 color = texture2D(image, uv).rgb;
  if (first) {
    // only the middle of each light, otherwise the streak is as thick as the light. Always blue
    vec3 above = texture2D(image, uv + vec2(0.0, 2.0 * texel.y)).rgb;
    vec3 below = texture2D(image, uv - vec2(0.0, 2.0 * texel.y)).rgb;
    color = dot(min(above, below), vec3(0.2126, 0.7152, 0.0722)) * vec3(0.35, 0.8, 2.2);
  }
  return color;
}

void main() {
  vec3 sum = vec3(0.0);
  for (int i = -4; i <= 4; i++) {
    float weight = (5.0 - abs(float(i))) / 25.0;
    sum += read(vUv + vec2(reach * texel.x * float(i), 0.0)) * weight;
  }
  gl_FragColor = vec4(sum, 1.0);
}`

export const mixShader = `
uniform sampler2D image;
uniform sampler2D flare;
uniform float strength;
uniform bool onlyFlare;
varying vec2 vUv;
void main() {
  vec3 color = onlyFlare ? vec3(0.0) : texture2D(image, vUv).rgb;
  gl_FragColor = vec4(color + texture2D(flare, vUv).rgb * strength, 1.0);
}`
