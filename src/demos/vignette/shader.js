// distance is 0 in the center and 1 in the corners for both shapes:
// oval is stretched with the screen, round keeps a true circle
export const fragmentShader = `
uniform sampler2D image;
uniform vec2 resolution;
uniform float strength;
uniform float start;
uniform bool oval;
uniform vec3 tint;
varying vec2 vUv;

void main() {
  vec2 p = vUv - 0.5;
  if (!oval) p *= resolution;
  float distance = length(p) / length(oval ? vec2(0.5) : 0.5 * resolution);
  float amount = strength * smoothstep(start, 1.0, distance);
  gl_FragColor = vec4(mix(texture2D(image, vUv).rgb, tint, amount), 1.0);
}`

// the same formula, for the numbers in the panel
export function amountAt([x, y], width, height, { strength, start, oval }) {
  const w = oval ? 1 : width
  const h = oval ? 1 : height
  const distance = Math.hypot((x - 0.5) * w, (y - 0.5) * h) / (0.5 * Math.hypot(w, h))
  const t = Math.min(Math.max((distance - start) / (1 - start), 0), 1)
  return strength * t * t * (3 - 2 * t)
}
