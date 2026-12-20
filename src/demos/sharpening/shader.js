// simple is an unsharp mask, adaptive is the idea behind AMD's CAS
export const fragmentShader = `
uniform sampler2D image;
uniform float amount;
uniform bool adaptive;
uniform bool onlyChange;

vec3 pixel(int x, int y) {
  ivec2 last = textureSize(image, 0) - 1;
  return texelFetch(image, clamp(ivec2(gl_FragCoord.xy) + ivec2(x, y), ivec2(0), last), 0).rgb;
}

vec3 unsharpMask(vec3 center) {
  vec3 sides = pixel(-1, 0) + pixel(1, 0) + pixel(0, -1) + pixel(0, 1);
  vec3 corners = pixel(-1, -1) + pixel(1, -1) + pixel(-1, 1) + pixel(1, 1);
  vec3 blurred = (center * 4.0 + sides * 2.0 + corners) / 16.0;
  return center + (center - blurred) * mix(0.8, 2.5, amount);
}

vec3 contrastAdaptive(vec3 center) {
  vec3 a = pixel(-1, 0);
  vec3 b = pixel(1, 0);
  vec3 c = pixel(0, -1);
  vec3 d = pixel(0, 1);
  vec3 darkest = min(center, min(min(a, b), min(c, d)));
  vec3 brightest = max(center, max(max(a, b), max(c, d)));
  // how much room is left before black or white: little room or a strong edge means less sharpening
  vec3 room = sqrt(clamp(min(darkest, 1.0 - brightest) / max(brightest, 0.001), 0.0, 1.0));
  vec3 weight = -room / mix(8.0, 5.0, amount);
  return (center + (a + b + c + d) * weight) / (1.0 + 4.0 * weight);
}

void main() {
  vec3 center = pixel(0, 0);
  vec3 color = clamp(adaptive ? contrastAdaptive(center) : unsharpMask(center), 0.0, 1.0);
  gl_FragColor = vec4(onlyChange ? 0.5 + (color - center) * 2.0 : color, 1.0);
}`
