import {
  AdditiveBlending,
  BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
} from 'three'
import { flareLights } from './lights.js'

const LIGHTS = 3
const GLOW = 0
const STAR = 1
const RING = 2
const DISC = 3
const HEXAGON = 4
const STREAK = 5

// [shape, place, width, height, color]. Place is on the line from the light (0)
// through the center of the screen (1) to the other side (2). Sizes are in half screen heights
const STYLES = {
  classic: [
    [GLOW, 0, 1.1, 1.1, [0.5, 0.36, 0.2]],
    [STAR, 0, 0.95, 0.95, [0.9, 0.75, 0.5]],
    [RING, 0, 0.62, 0.62, [0.07, 0.07, 0.07]],
    [DISC, 0.42, 0.05, 0.05, [0.3, 0.16, 0.05]],
    [HEXAGON, 0.62, 0.11, 0.11, [0.06, 0.12, 0.05]],
    [DISC, 0.8, 0.03, 0.03, [0.3, 0.3, 0.16]],
    [HEXAGON, 1.22, 0.17, 0.17, [0.04, 0.09, 0.16]],
    [DISC, 1.42, 0.06, 0.06, [0.2, 0.07, 0.2]],
    [HEXAGON, 1.7, 0.27, 0.27, [0.03, 0.09, 0.08]],
    [DISC, 1.95, 0.1, 0.1, [0.2, 0.1, 0.03]],
    [RING, 2.2, 0.45, 0.45, [0.045, 0.045, 0.045]],
  ],
  cinematic: [
    [GLOW, 0, 0.7, 0.7, [0.35, 0.34, 0.36]],
    [STREAK, 0, 3.6, 0.018, [0.35, 0.65, 1.6]],
    [STREAK, 0, 2.2, 0.08, [0.07, 0.15, 0.42]],
    [DISC, 0.5, 0.11, 0.035, [0.04, 0.1, 0.25]],
    [DISC, 1.35, 0.18, 0.055, [0.03, 0.08, 0.2]],
    [DISC, 1.8, 0.1, 0.03, [0.06, 0.1, 0.28]],
    [DISC, 2.15, 0.34, 0.1, [0.02, 0.05, 0.14]],
  ],
}

export function spriteCount(style) {
  return STYLES[style].length * LIGHTS
}

const vertexShader = `
attribute float light;
attribute float shape;
attribute float place;
attribute vec2 spriteSize;
attribute vec3 tint;
uniform sampler2D depth;
uniform float near;
uniform float far;
uniform float aspect;
uniform float strength;
uniform vec4 lights[${LIGHTS}]; // screen x, y, distance, brightness
uniform vec4 looks[${LIGHTS}]; // tint, size
uniform float radii[${LIGHTS}]; // on the screen
varying vec2 vPoint;
varying vec3 vColor;
varying float vShape;

// how much of the light can be seen: 24 points spread over its disc are checked
// against the depth of the finished scene. Points outside the screen count as hidden
float visibleShare(vec4 source, float radius) {
  float seen = 0.0;
  for (int i = 0; i < 24; i++) {
    float angle = float(i) * 2.399963;
    vec2 point = source.xy + sqrt((float(i) + 0.5) / 24.0) * radius
      * vec2(cos(angle) / aspect, sin(angle));
    if (any(greaterThan(abs(point), vec2(1.0)))) continue;
    float z = texture2D(depth, point * 0.5 + 0.5).r * 2.0 - 1.0;
    float distance = 2.0 * near * far / (far + near - z * (far - near));
    if (distance > source.z * 0.96) seen += 1.0;
  }
  return seen / 24.0;
}

void main() {
  int index = int(light);
  vec4 source = lights[index];
  float brightness = source.w * strength;
  if (brightness > 0.0) brightness *= visibleShare(source, radii[index]);

  vPoint = position.xy;
  vShape = shape;
  vColor = tint * looks[index].rgb * brightness;
  vec2 halfSize = spriteSize * looks[index].a * vec2(1.0 / aspect, 1.0);
  gl_Position = vec4(source.xy * (1.0 - place) + position.xy * halfSize, 0.0, 1.0);
  if (brightness <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`

const fragmentShader = `
varying vec2 vPoint;
varying vec3 vColor;
varying float vShape;

float lensPart(float d) {
  return smoothstep(1.0, 0.94, d) * (0.45 + 0.55 * d * d);
}

void main() {
  float r = length(vPoint);
  float fade = max(1.0 - r, 0.0);
  vec3 light = vec3(0.0);
  if (vShape < 0.5) {
    light = vec3(pow(fade, 3.0) + 0.6 * pow(fade, 14.0));
  } else if (vShape < 1.5) {
    float angle = atan(vPoint.y, vPoint.x);
    float rays = pow(abs(cos(angle * 4.0 + 0.3)), 90.0) + 0.5 * pow(abs(cos(angle * 9.0)), 60.0);
    light = vec3(rays * pow(fade, 4.0));
  } else if (vShape < 2.5) {
    // red outside, blue inside
    vec3 d = (r - vec3(0.93, 0.89, 0.85)) / 0.035;
    light = exp(-d * d);
  } else if (vShape < 3.5) {
    light = vec3(lensPart(r));
  } else if (vShape < 4.5) {
    vec2 p = abs(vPoint);
    light = vec3(lensPart(max(p.x * 0.866 + p.y * 0.5, p.y) / 0.866));
  } else {
    float ends = max(1.0 - abs(vPoint.x), 0.0);
    float thin = exp(-vPoint.y * vPoint.y * 6.0) * smoothstep(1.0, 0.6, abs(vPoint.y));
    light = vec3(pow(ends, 3.0) * thin);
  }
  gl_FragColor = vec4(light * vColor, 1.0);
}`

function createGeometry(style) {
  const parts = STYLES[style]
  const values = { light: [], shape: [], place: [], spriteSize: [], tint: [] }
  for (let light = 0; light < LIGHTS; light++) {
    for (const [shape, place, width, height, tint] of parts) {
      values.light.push(light)
      values.shape.push(shape)
      values.place.push(place)
      values.spriteSize.push(width, height)
      values.tint.push(...tint)
    }
  }
  const count = values.light.length
  const corners = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0])
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(corners, 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  geometry.instanceCount = count
  for (const [name, list] of Object.entries(values)) {
    geometry.setAttribute(
      name,
      new InstancedBufferAttribute(new Float32Array(list), list.length / count),
    )
  }
  return geometry
}

export function createSprites(depthTexture) {
  const uniforms = {
    depth: { value: depthTexture },
    near: { value: 0 },
    far: { value: 0 },
    aspect: { value: 1 },
    strength: { value: 1 },
    lights: { value: Array.from({ length: LIGHTS }, () => new Vector4()) },
    looks: { value: Array.from({ length: LIGHTS }, () => new Vector4()) },
    radii: { value: new Array(LIGHTS).fill(0) },
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  })
  const scene = new Scene()
  const meshes = Object.fromEntries(
    Object.keys(STYLES).map((style) => {
      const mesh = new Mesh(createGeometry(style), material)
      mesh.frustumCulled = false
      scene.add(mesh)
      return [style, mesh]
    }),
  )
  return { scene, camera: new OrthographicCamera(), meshes, material, uniforms }
}

const point = new Vector3()
const toCamera = new Vector3()

export function updateSprites({ meshes, uniforms }, camera, { style, strength, moving }) {
  for (const [name, mesh] of Object.entries(meshes)) mesh.visible = name === style
  uniforms.near.value = camera.near
  uniforms.far.value = camera.far
  uniforms.aspect.value = camera.aspect
  uniforms.strength.value = strength
  const focal = camera.projectionMatrix.elements[5]

  flareLights(moving).forEach((light, i) => {
    toCamera.copy(camera.position).sub(light.position).normalize()
    // a headlight shines only forward, so its flare fades when it isn't pointed at you
    const facing = light.forward ? Math.max(toCamera.dot(light.forward), 0) ** 6 : 1
    const depth = -point.copy(light.position).applyMatrix4(camera.matrixWorldInverse).z
    point.applyMatrix4(camera.projectionMatrix)
    uniforms.lights.value[i].set(point.x, point.y, depth, depth > 0 ? facing : 0)
    uniforms.looks.value[i].set(...light.tint, light.scale)
    uniforms.radii.value[i] = (light.radius * focal) / depth
  })
}

export function disposeSprites({ meshes, material }) {
  Object.values(meshes).forEach((mesh) => mesh.geometry.dispose())
  material.dispose()
}
