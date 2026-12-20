// colors are in nits, so they go far above 1
const common = `
const vec3 SUN = normalize(vec3(0.13, 0.125, -1.0));

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x),
    f.y
  );
}`

export const skyVertex = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

export const skyFragment = `${common}
varying vec3 vDirection;

float fbm(vec2 p) {
  float sum = 0.0;
  float size = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += noise(p) * size;
    p = p * 2.03 + 17.0;
    size *= 0.5;
  }
  return sum;
}

void main() {
  vec3 d = normalize(vDirection);
  float up = max(d.y, 0.0);
  float near = max(dot(d, SUN), 0.0);
  float side = 0.5 + 0.5 * dot(normalize(d.xz), normalize(SUN.xz));

  vec3 sky = mix(vec3(330.0, 135.0, 50.0), vec3(120.0, 62.0, 78.0), smoothstep(0.0, 0.2, up));
  sky = mix(sky, vec3(18.0, 32.0, 74.0), smoothstep(0.1, 0.5, up));
  sky *= mix(0.2, 1.0, side * side);
  sky += vec3(300.0, 120.0, 36.0) * pow(near, 40.0);

  // long flat clouds, thin edges let more of the sun through
  vec2 p = vec2(atan(d.x, -d.z) * 3.6, up * 22.0);
  float density = fbm(p + vec2(3.0, 1.3) + 0.8 * fbm(p * 0.7));
  float cloud = smoothstep(0.43, 0.68, density) * smoothstep(0.0, 0.05, up);
  float thin = 1.0 - smoothstep(0.45, 0.78, density);
  float lit = pow(near, 22.0);
  vec3 cloudColor = mix(vec3(34.0, 24.0, 40.0), vec3(150.0, 62.0, 52.0), thin) * mix(0.3, 1.0, side);
  cloudColor += vec3(1900.0, 900.0, 330.0) * lit * (0.04 + 1.5 * thin * thin * thin);
  sky = mix(sky, cloudColor, cloud * 0.92);

  sky += vec3(1500.0, 760.0, 260.0) * pow(near, 900.0) * (1.0 - cloud * 0.6);
  float disk = smoothstep(cos(0.043), cos(0.039), dot(d, SUN));
  sky = mix(sky, vec3(7000.0, 4700.0, 2200.0), disk * (1.0 - cloud * 0.75));
  gl_FragColor = vec4(sky, 1.0);
}`

export const cityVertex = `
varying vec3 vPosition;
varying vec3 vNormal2;
varying float vSeed;
void main() {
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vPosition = world.xyz;
  vNormal2 = normal;
  vSeed = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

export const cityFragment = `${common}
varying vec3 vPosition;
varying vec3 vNormal2;
varying float vSeed;

void main() {
  float wall = 1.0 - step(0.5, abs(vNormal2.y));
  vec3 color = vec3(7.0, 8.0, 13.0) * (0.7 + 0.6 * hash(vec2(vSeed, 2.0)));
  color += vec3(420.0, 170.0, 60.0) * max(dot(vNormal2, SUN), 0.0);

  vec2 p = vec2(abs(vNormal2.x) > 0.5 ? vPosition.z : vPosition.x, vPosition.y) / vec2(0.62, 0.8);
  vec2 cell = floor(p);
  vec2 edge = abs(fract(p) - 0.5);
  vec2 soft = fwidth(p) + 0.02;
  float window = smoothstep(0.3 + soft.x, 0.3 - soft.x, edge.x);
  window *= smoothstep(0.28 + soft.y, 0.28 - soft.y, edge.y);
  float pick = hash(cell + floor(vSeed * 10.0));
  vec3 lamp = pick > 0.93 ? vec3(150.0, 210.0, 260.0) : vec3(330.0, 190.0, 80.0);
  lamp *= 0.25 + 0.75 * hash(cell * 1.3 + 5.0);
  color = mix(color, pick > 0.66 ? lamp : vec3(5.0, 6.0, 10.0), window * wall);

  float far = 1.0 - exp(-max(length(vPosition - cameraPosition) - 20.0, 0.0) * 0.0042);
  gl_FragColor = vec4(mix(color, vec3(230.0, 96.0, 46.0), far), 1.0);
}`

export const waterShader = {
  name: 'Water',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    time: { value: 0 },
  },
  vertexShader: `
uniform mat4 textureMatrix;
varying vec4 vMirror;
varying vec3 vPosition;
void main() {
  vMirror = textureMatrix * vec4(position, 1.0);
  vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
  fragmentShader: `${common}
uniform sampler2D tDiffuse;
uniform float time;
varying vec4 vMirror;
varying vec3 vPosition;

float waves(vec2 p) {
  return noise(p * vec2(0.9, 2.2) + vec2(time * 0.3, time * 0.5))
    + 0.5 * noise(p * vec2(2.3, 5.1) - vec2(time * 0.5, time * 0.3));
}

void main() {
  vec3 view = cameraPosition - vPosition;
  float distance = length(view);
  vec2 p = vPosition.xz;
  float here = waves(p);
  vec2 slope = vec2(waves(p + vec2(0.06, 0.0)) - here, waves(p + vec2(0.0, 0.06)) - here);
  // small waves far away would only flicker
  slope /= 1.0 + distance * 0.05;

  vec2 uv = vMirror.xy / vMirror.w;
  vec3 mirrored = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float spread = (float(i) - 2.5) / 2.5;
    mirrored += texture2D(tDiffuse, uv + slope * vec2(0.12, 0.5) + vec2(0.0, spread * 0.012)).rgb;
  }
  float fresnel = mix(0.12, 0.8, pow(1.0 - view.y / distance, 4.0));
  gl_FragColor = vec4(vec3(2.0, 4.0, 8.0) + mirrored / 6.0 * fresnel, 1.0);
}`,
}
