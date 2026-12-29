import { BackSide, Color, ShaderMaterial, Vector3 } from 'three'

export const SUN = new Vector3(-0.42, 0.34, -0.84).normalize()
export const HAZE = '#ecd9c4'

const skyColors = /* glsl */ `
uniform vec3 sun;
vec3 skyAt(vec3 ray) {
  float up = max(ray.y, 0.0);
  vec3 color = mix(vec3(0.9, 0.74, 0.58), vec3(0.09, 0.3, 0.68), pow(up, 0.52));
  float toSun = max(dot(ray, sun), 0.0);
  return color + vec3(1.0, 0.78, 0.5) * (0.35 * pow(toSun, 6.0) + 0.6 * pow(toSun, 90.0));
}`

const vertexShader = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`

export const createSky = (sun = SUN) =>
  new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: { sun: { value: sun } },
    vertexShader,
    fragmentShader: /* glsl */ `
      ${skyColors}
      varying vec3 vWorld;
      void main() {
        vec3 ray = normalize(vWorld - cameraPosition);
        float disc = smoothstep(0.9993, 0.9996, dot(ray, sun));
        gl_FragColor = vec4(skyAt(ray) + disc * vec3(6.0, 5.0, 3.6), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })

// the tiny glints come from the light, not from an edge, so MSAA can't calm them down
export const createWater = () =>
  new ShaderMaterial({
    uniforms: {
      sun: { value: SUN },
      time: { value: 0 },
      deep: { value: new Color('#0f4a5c') },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      ${skyColors}
      uniform float time;
      uniform vec3 deep;
      varying vec3 vWorld;
      vec2 slope(vec2 p, vec2 direction, float size, float speed, float steep) {
        return direction * cos(dot(p, direction) * size + time * speed) * steep;
      }
      void main() {
        vec2 p = vWorld.xz;
        vec3 toEye = cameraPosition - vWorld;
        float far = length(toEye);
        vec2 tilt = slope(p, vec2(0.8, 0.6), 1.7, 1.1, 0.05) + slope(p, vec2(-0.5, 0.87), 2.9, 1.7, 0.045)
          + slope(p, vec2(0.98, -0.2), 5.3, 2.3, 0.04) + slope(p, vec2(0.3, 0.95), 9.1, 3.1, 0.04)
          + slope(p, vec2(-0.7, 0.7), 15.0, 4.0, 0.035);
        vec3 normal = normalize(vec3(-tilt.x, 1.0, -tilt.y));
        vec3 view = toEye / far;
        vec3 mirrored = reflect(-view, normal);
        mirrored.y = abs(mirrored.y);
        float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(normal, view), 0.0), 5.0);
        vec3 color = mix(deep, skyAt(mirrored), clamp(fresnel, 0.0, 0.85));
        color += vec3(1.0, 0.85, 0.6) * 5.0 * pow(max(dot(mirrored, sun), 0.0), 700.0);
        gl_FragColor = vec4(mix(skyAt(-view * vec3(1.0, 0.0, 1.0)), color, exp(-far * 0.012)), 1.0);
      }`,
  })
