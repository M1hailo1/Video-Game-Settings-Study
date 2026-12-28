import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from 'three'
import { SUN_ANGLE } from './terrain.js'

const direction = (height) =>
  new Vector3(Math.sin(SUN_ANGLE), height, -Math.cos(SUN_ANGLE)).normalize()

const colors = (values) =>
  Object.fromEntries(Object.entries(values).map(([name, hex]) => [name, new Color(hex)]))

export const TIMES = {
  sunset: {
    sun: direction(0.24),
    disc: 18,
    size: 0.9994,
    stars: 0,
    sunLight: 5.2,
    skyLight: 2.1,
    lamps: 0.75,
    ...colors({
      top: '#2f5287',
      middle: '#c98f77',
      low: '#ffb264',
      sunColor: '#ffb170',
      above: '#93a5cb',
      below: '#5b4938',
      cloud: '#f29a72',
      water: '#0d2a33',
      haze: '#c98d6c',
    }),
  },
  night: {
    sun: direction(0.36),
    disc: 3.2,
    size: 0.9995,
    stars: 1,
    sunLight: 1.5,
    skyLight: 1.1,
    lamps: 1.25,
    ...colors({
      top: '#060a1a',
      middle: '#101a33',
      low: '#22304d',
      sunColor: '#a9c1ff',
      above: '#5a72ad',
      below: '#1d1a1c',
      cloud: '#1d2944',
      water: '#040b14',
      haze: '#1a2640',
    }),
  },
}

// also used by the water when it only reflects the sky
export const skyColor = /* glsl */ `
uniform vec3 skyTop;
uniform vec3 skyMiddle;
uniform vec3 skyLow;
vec3 plainSky(float height) {
  float h = clamp(height, 0.0, 1.0);
  vec3 color = mix(skyLow, skyMiddle, smoothstep(0.0, 0.2, h));
  return mix(color, skyTop, smoothstep(0.1, 0.62, h));
}`

export function createSky() {
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: {
      skyTop: { value: new Color() },
      skyMiddle: { value: new Color() },
      skyLow: { value: new Color() },
      cloudColor: { value: new Color() },
      sunColor: { value: new Color() },
      sunDirection: { value: new Vector3() },
      disc: { value: 1 },
      discSize: { value: 0.999 },
      stars: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${skyColor}
      uniform vec3 cloudColor;
      uniform vec3 sunColor;
      uniform vec3 sunDirection;
      uniform float disc;
      uniform float discSize;
      uniform float stars;
      varying vec3 vDirection;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
          mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }

      void main() {
        vec3 ray = normalize(vDirection);
        vec3 color = plainSky(ray.y);
        float toSun = max(dot(ray, sunDirection), 0.0);
        color += sunColor * (0.22 * pow(toSun, 10.0) + 0.5 * pow(toSun, 260.0)) * (1.0 - stars * 0.75);

        if (stars > 0.0 && ray.y > 0.02) {
          vec2 cell = ray.xz / (ray.y + 0.45) * 95.0;
          float star = hash(floor(cell));
          float dotted = smoothstep(0.24, 0.0, length(fract(cell) - 0.5));
          color += vec3(0.8, 0.88, 1.0) * dotted * smoothstep(0.985, 1.0, star) * 2.4 * stars;
        }

        if (ray.y > 0.0) {
          vec2 at = ray.xz / (ray.y + 0.12);
          float cloud = 0.0, size = 0.5;
          vec2 p = at * vec2(0.8, 2.0);
          for (int i = 0; i < 5; i++) { cloud += noise(p) * size; p *= 2.1; size *= 0.5; }
          float cover = smoothstep(0.5, 0.78, cloud) * smoothstep(0.02, 0.16, ray.y);
          vec3 lit = cloudColor * (0.75 + 1.1 * pow(toSun, 5.0));
          color = mix(color, lit, cover * 0.75);
        }
        color += sunColor * disc * smoothstep(discSize, discSize + 0.0002, toSun);
        gl_FragColor = vec4(color, 1.0);
      }`,
  })
  const sky = new Mesh(new SphereGeometry(420, 48, 32), material)
  sky.renderOrder = -1
  sky.frustumCulled = false
  return sky
}
