// everything in this demo is in nits, the real unit for how bright a screen is
export const SDR_WHITE = 200
export const PEAKS = [400, 600, 1000, 2000]

// the luminance map: what an SDR screen can show is gray, everything above it has a color
export const BANDS = [
  { from: 200, color: '#3f9b5c' },
  { from: 400, color: '#e3c53a' },
  { from: 1000, color: '#e8792b' },
  { from: 2000, color: '#d8304a' },
]

const vec3 = (hex) =>
  `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')})`

const common = `
uniform sampler2D image;
uniform sampler2D hud;
uniform bool hdr;
uniform float peak;
uniform float paperWhite;
varying vec2 vUv;

float brightnessOf(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float highest(vec3 c) { return max(c.r, max(c.g, c.b)); }

// each color is squeezed on its own, so a bright red also gains green and blue and turns pale
vec3 toSdr(vec3 nits) {
  return ${SDR_WHITE}.0 * (1.0 - exp(-nits / ${SDR_WHITE}.0));
}

// untouched up to 60% of what the screen can do, then it slows down toward the peak.
// only the sun is so bright that it also turns a little white, like it would to the eye
vec3 toHdr(vec3 nits) {
  float knee = peak * 0.6;
  float top = highest(nits);
  if (top <= knee) return nits;
  float shown = knee + (peak - knee) * (1.0 - exp(-(top - knee) / (peak - knee)));
  return mix(nits / top * shown, vec3(shown), 0.6 * smoothstep(1800.0, 7000.0, top));
}

float limit() { return hdr ? peak : ${SDR_WHITE}.0; }
float interfaceWhite() { return hdr ? min(paperWhite, peak) : ${SDR_WHITE}.0; }
`

export const displayShader = `${common}
uniform bool map;

// the same for every option: white on the visitor's screen stands for 2000 nits
vec3 simulate(vec3 nits) {
  float x = highest(nits) / 320.0;
  return x > 0.0 ? nits / highest(nits) * x * (1.0 + x / 39.0) / (1.0 + x) : vec3(0.0);
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 mapColor(vec3 nits) {
  float l = brightnessOf(nits);
  vec3 color = vec3(0.05 + 0.6 * pow(min(l / ${SDR_WHITE}.0, 1.0), 0.45));
  ${BANDS.map(({ from, color }) => `if (l > ${from}.5) color = ${vec3(color)};`).join('\n  ')}
  // stripes where the screen can't keep up
  float stripe = step(0.5, fract((gl_FragCoord.x + gl_FragCoord.y) / 14.0));
  return highest(nits) > limit() ? color * mix(0.62, 1.0, stripe) : color;
}

void main() {
  vec3 wanted = max(texture2D(image, vUv).rgb, 0.0);
  float ui = texture2D(hud, vUv).a;
  if (map) {
    gl_FragColor = vec4(mix(mapColor(wanted), mapColor(vec3(interfaceWhite())), ui), 1.0);
    return;
  }
  vec3 shown = mix(hdr ? toHdr(wanted) : toSdr(wanted), vec3(interfaceWhite()), ui);
  gl_FragColor = vec4(encode(simulate(shown)), 1.0);
}`

// what the game wants, what SDR shows, what the chosen screen shows, and if it's over the limit.
// with a point set, the whole target reads that one pixel
export const measureShader = `${common}
uniform vec2 point;
void main() {
  vec3 wanted = max(texture2D(image, point.x < 0.0 ? vUv : point).rgb, 0.0);
  vec3 sdr = toSdr(wanted);
  gl_FragColor = vec4(
    brightnessOf(wanted),
    brightnessOf(sdr),
    brightnessOf(hdr ? toHdr(wanted) : sdr),
    highest(wanted) > limit() ? 1.0 : 0.0
  );
}`
