// strength is the red-to-blue distance as a share of the image width:
// reached in the corners with the lens shape, everywhere otherwise
export const fragmentShader = `
uniform sampler2D image;
uniform vec2 resolution;
uniform float strength;
uniform bool lens;
uniform int samples;
varying vec2 vUv;

vec2 spread(vec2 uv) {
  float shift = strength * resolution.x;
  if (!lens) return vec2(shift, 0.0);
  vec2 fromCenter = (uv - 0.5) * resolution / (0.5 * length(resolution));
  return fromCenter * length(fromCenter) * shift;
}

void main() {
  vec2 offset = spread(vUv) / resolution;
  vec3 color = vec3(0.0);
  if (samples == 3) {
    color.r = texture2D(image, vUv + offset * 0.5).r;
    color.g = texture2D(image, vUv).g;
    color.b = texture2D(image, vUv - offset * 0.5).b;
  } else {
    vec3 total = vec3(0.0);
    for (int i = 0; i < samples; i++) {
      float t = float(i) / float(samples - 1);
      // blue at 0, green in the middle, red at 1, blending into each other like a rainbow
      vec3 weight = max(1.0 - 2.0 * abs(t - vec3(1.0, 0.5, 0.0)), 0.0);
      color += weight * texture2D(image, vUv + offset * (t - 0.5)).rgb;
      total += weight;
    }
    color /= total;
  }
  gl_FragColor = vec4(color, 1.0);
}`

// the same formula as spread(), for the numbers in the panel
export function shiftAt([x, y], width, height, strength, lens) {
  const shift = strength * width
  if (!lens) return shift
  const r = Math.hypot((x - 0.5) * width, (y - 0.5) * height) / (0.5 * Math.hypot(width, height))
  return shift * r * r
}
