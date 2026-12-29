import {
  AdditiveBlending,
  Color,
  Group,
  HalfFloatType,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from 'three'

export const PORTAL_WIDTH = 1.3
export const PORTAL_HEIGHT = 2.35
const HALF_TURN = new Matrix4().makeRotationY(Math.PI)
const GLOW = 1.35

const vertexShader = /* glsl */ `
varying vec2 vPoint;
uniform float size;
void main() {
  vPoint = (uv * 2.0 - 1.0) * size;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const swirl = /* glsl */ `
varying vec2 vPoint;
uniform float time;
uniform vec3 color;
float waves(float angle) {
  return sin(angle * 5.0 + time * 1.7) + sin(angle * 9.0 - time * 2.3) + sin(angle * 14.0 + time * 3.1);
}`

const surfaceShader = /* glsl */ `
${swirl}
uniform sampler2D view;
uniform vec2 screen;
uniform bool closed;
void main() {
  float d = length(vPoint);
  if (d > 1.0) discard;
  float edge = 0.93 + 0.012 * waves(atan(vPoint.y, vPoint.x));
  float rim = smoothstep(edge - 0.05, edge, d);
  vec3 inside = closed ? color * (0.25 + 0.5 * d * d) : texture2D(view, gl_FragCoord.xy / screen).rgb;
  gl_FragColor = vec4(mix(inside, color * 2.2, rim), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

const glowShader = /* glsl */ `
${swirl}
void main() {
  float d = length(vPoint);
  if (d < 0.97) discard;
  float reach = ${GLOW.toFixed(2)} - 1.0;
  float fade = pow(max(0.0, 1.0 - (d - 1.0) / reach), 2.5);
  gl_FragColor = vec4(color * fade * (0.75 + 0.08 * waves(atan(vPoint.y, vPoint.x))), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

const corner = new Vector3()
const normal = new Vector3()
const spot = new Vector3()
const plane = new Plane()
const clip = new Vector4()
const q = new Vector4()

// moves the camera's near plane onto the exit portal, so the wall behind it isn't in the way
function clipAt(camera, exit) {
  normal.set(0, 0, 1).transformDirection(exit.matrixWorld)
  spot.setFromMatrixPosition(exit.matrixWorld)
  plane.setFromNormalAndCoplanarPoint(normal, spot).applyMatrix4(camera.matrixWorldInverse)
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
  const { elements } = camera.projectionMatrix
  q.set(
    (Math.sign(clip.x) + elements[8]) / elements[0],
    (Math.sign(clip.y) + elements[9]) / elements[5],
    -1,
    (1 + elements[10]) / elements[14],
  )
  clip.multiplyScalar(2 / clip.dot(q))
  elements[2] = clip.x
  elements[6] = clip.y
  elements[10] = clip.z + 1
  elements[14] = clip.w
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// only the part of the screen the portal covers is drawn
function limitTo(target, mesh, camera) {
  let [left, right, bottom, top] = [1, -1, 1, -1]
  for (const x of [-0.5, 0.5]) {
    for (const y of [-0.5, 0.5]) {
      corner.set(x * PORTAL_WIDTH, y * PORTAL_HEIGHT, 0).applyMatrix4(mesh.matrixWorld)
      corner.applyMatrix4(camera.matrixWorldInverse)
      if (corner.z > -camera.near) {
        ;[left, right, bottom, top] = [-1, 1, -1, 1]
        continue
      }
      corner.applyMatrix4(camera.projectionMatrix)
      left = Math.min(left, corner.x)
      right = Math.max(right, corner.x)
      bottom = Math.min(bottom, corner.y)
      top = Math.max(top, corner.y)
    }
  }
  const { width, height } = target
  const toPixels = (value, size) =>
    Math.min(size, Math.max(0, Math.round((value * 0.5 + 0.5) * size)))
  const x = Math.max(0, toPixels(left, width) - 2)
  const y = Math.max(0, toPixels(bottom, height) - 2)
  target.scissor.set(x, y, toPixels(right, width) + 2 - x, toPixels(top, height) + 2 - y)
  target.scissorTest = true
}

function createPortal({ color, position, turn }) {
  const uniforms = {
    color: { value: new Color(color) },
    time: { value: 0 },
    size: { value: 1 },
    view: { value: null },
    screen: { value: new Vector2(1, 1) },
    closed: { value: false },
  }
  const surface = (changes) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader: surfaceShader,
      uniforms: { ...uniforms, ...changes },
    })
  const plate = new PlaneGeometry(PORTAL_WIDTH, PORTAL_HEIGHT)
  const live = new Mesh(plate, surface({}))
  // what the other portal shows in its place; a portal inside a portal would never end
  const flat = new Mesh(plate, surface({ closed: { value: true }, view: { value: null } }))
  flat.visible = false
  const glow = new Mesh(
    new PlaneGeometry(PORTAL_WIDTH * GLOW, PORTAL_HEIGHT * GLOW),
    new ShaderMaterial({
      vertexShader,
      fragmentShader: glowShader,
      uniforms: { ...uniforms, size: { value: GLOW } },
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  const group = new Group()
  group.add(live, flat, glow)
  group.position.set(...position)
  group.rotation.y = turn
  const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 })
  uniforms.view.value = target.texture
  return { group, live, flat, glow, target, uniforms }
}

export function createPortals(places) {
  const portals = places.map(createPortal)
  const root = new Group()
  root.add(...portals.map(({ group }) => group))
  const eye = new PerspectiveCamera()
  const size = new Vector2()

  portals.forEach((portal, i) => {
    const exit = portals[1 - i]
    // runs only while the portal is on the screen
    portal.live.onBeforeRender = (gl, scene, camera) => {
      const { target, uniforms } = portal
      gl.getDrawingBufferSize(size)
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y)
      uniforms.screen.value.copy(size)

      eye.near = camera.near
      eye.far = camera.far
      eye.matrixAutoUpdate = false
      eye.matrix
        .copy(portal.live.matrixWorld)
        .invert()
        .multiply(camera.matrixWorld)
        .premultiply(HALF_TURN)
        .premultiply(exit.live.matrixWorld)
      eye.matrix.decompose(eye.position, eye.quaternion, eye.scale)
      eye.updateMatrixWorld(true)
      eye.projectionMatrix.copy(camera.projectionMatrix)
      clipAt(eye, exit.live)
      limitTo(target, portal.live, camera)

      const before = gl.getRenderTarget()
      const shadows = gl.shadowMap.autoUpdate
      const show = (inside) =>
        portals.forEach(({ live, flat }) => {
          live.visible = !inside
          flat.visible = inside
        })
      show(true)
      gl.shadowMap.autoUpdate = false
      gl.setRenderTarget(target)
      gl.clear()
      gl.render(scene, eye)
      gl.setRenderTarget(before)
      gl.shadowMap.autoUpdate = shadows
      show(false)
    }
  })

  return {
    root,
    setTime: (time) => portals.forEach(({ uniforms }) => (uniforms.time.value = time)),
    dispose: () =>
      portals.forEach(({ live, flat, glow, target }) => {
        target.dispose()
        for (const mesh of [live, flat, glow]) {
          mesh.geometry.dispose()
          mesh.material.dispose()
        }
      }),
  }
}
