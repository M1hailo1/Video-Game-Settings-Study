// rate: new patterns per second, 0 for a frozen one, -1 for a new one every frame
export const fragmentShader = `
uniform sampler2D image;
uniform float time;
uniform int frame;
uniform float strength;
uniform float grain;
uniform bool colored;
uniform int rate;
varying vec2 vUv;

// PCG hash: three unrelated random numbers, -1 to 1, for every point and pattern
vec3 random(ivec2 p, int pattern) {
  uvec3 v = uvec3(ivec3(p, pattern)) * 1664525u + 1013904223u;
  v += v.yzx * v.zxy;
  v ^= v >> 16u;
  v += v.yzx * v.zxy;
  return vec3(v >> 8u) / 8388607.5 - 1.0;
}

// random values on a grid, smoothed in between. Smoothing also evens them out,
// so the result is scaled back up to look equally strong at every size
vec3 noise(vec2 p, int pattern) {
  ivec2 cell = ivec2(floor(p));
  vec2 f = fract(p);
  vec4 w = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
  vec3 sum = w.x * random(cell, pattern) + w.y * random(cell + ivec2(1, 0), pattern)
    + w.z * random(cell + ivec2(0, 1), pattern) + w.w * random(cell + ivec2(1, 1), pattern);
  return sum / length(w);
}

void main() {
  vec3 color = texture2D(image, vUv).rgb;
  int pattern = rate < 0 ? frame : int(floor(time * float(rate)));
  vec3 n = noise(floor(gl_FragCoord.xy) / grain, pattern);
  if (!colored) n = n.rrr;

  // film shows its grain in the dark and middle tones, hardly at all in pure white
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float visible = mix(1.0, 0.2, luma * luma);
  gl_FragColor = vec4(clamp(color + n * strength * visible, 0.0, 1.0), 1.0);
}`
