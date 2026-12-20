export const NEUTRAL = { gamma: 1, brightness: 0, contrast: 1 }

// light reflected off the screen, compared to the screen's own white
export const ROOMS = { dark: 0, lit: 0.012, sunny: 0.05 }

const clamp = (value) => Math.min(Math.max(value, 0), 1)

// tones go from 0 (black) to 1 (white), as they are sent to the monitor
export function adjust(tone, { gamma, brightness, contrast }) {
  return clamp((tone - 0.5) * contrast + 0.5 + brightness) ** (1 / gamma)
}

// the reflection adds light, so it's added to the light the monitor gives off, not to the tone
export function withReflection(tone, reflection) {
  return clamp(tone ** 2.2 + reflection) ** (1 / 2.2)
}

const common = `
uniform sampler2D image;
uniform float gamma;
uniform float brightness;
uniform float contrast;
varying vec2 vUv;
vec3 adjusted(vec3 tone) {
  return pow(clamp((tone - 0.5) * contrast + 0.5 + brightness, 0.0, 1.0), vec3(1.0 / gamma));
}`

export const screenShader = `${common}
uniform float reflection;
void main() {
  vec3 tone = adjusted(texture2D(image, vUv).rgb);
  // the window is above the screen, so its top half reflects more
  vec3 light = pow(tone, vec3(2.2)) + reflection * mix(0.7, 1.3, vUv.y);
  gl_FragColor = vec4(pow(clamp(light, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`

// red: the tone before the change, green: lost in black, blue: lost in white
export const measureShader = `${common}
float highest(vec3 c) { return max(c.r, max(c.g, c.b)); }
float lowest(vec3 c) { return min(c.r, min(c.g, c.b)); }
void main() {
  vec3 before = texture2D(image, vUv).rgb;
  vec3 after = adjusted(before);
  bool black = highest(after) < 0.012 && highest(before) >= 0.012;
  bool white = lowest(after) > 0.99 && lowest(before) <= 0.99;
  float tone = dot(before, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(tone, black ? 1.0 : 0.0, white ? 1.0 : 0.0, 1.0);
}`
