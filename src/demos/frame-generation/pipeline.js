import {
  BufferGeometry,
  Color,
  DoubleSide,
  HalfFloatType,
  Matrix4,
  NearestFilter,
  OrthographicCamera,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { draw, quad } from '../upscaling/pipeline.js'
import { velocityShader } from '../upscaling/shaders.js'
import { createHud, createHudPicture, paintHud } from './hud.js'
import { generateShader, screenShader, splatShader } from './shaders.js'

const VIEWS = ['image', 'motion', 'error']
const MAX_PIXELS = 2.4e6
const BLACK = new Color('#000')

export function createPipeline(gl) {
  const flat = { depthBuffer: false }
  const motion = { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter }
  const createFrame = () => ({
    index: null,
    color: new WebGLRenderTarget(1, 1, flat),
    motion: new WebGLRenderTarget(1, 1, motion),
    viewProjection: new Matrix4(),
    eye: new PerspectiveCamera(),
    hud: createHudPicture(),
  })

  const velocity = new ShaderMaterial({ ...velocityShader, side: DoubleSide })
  velocity.uniforms = {
    currentViewProjection: { value: new Matrix4() },
    previousViewProjection: { value: new Matrix4() },
    previousModelMatrix: { value: new Matrix4() },
    far: { value: 1 },
  }
  const previousMatrices = new WeakMap()
  velocity.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    velocity.uniforms.previousModelMatrix.value.copy(previousMatrices.get(object))
    velocity.uniformsNeedUpdate = true
  }

  // the points have no data of their own, the shader reads it all from the motion texture
  const splat = new ShaderMaterial({
    ...splatShader,
    uniforms: { motion: { value: null }, phase: { value: 0 } },
    toneMapped: false,
  })
  const points = new Points(new BufferGeometry(), splat)
  points.frustumCulled = false

  return {
    // the frame on the screen, the one before it and the one that's being drawn
    frames: [createFrame(), createFrame(), createFrame()],
    truth: createFrame(),
    raw: new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      samples: Math.min(4, gl.capabilities.maxSamples),
    }),
    generated: new WebGLRenderTarget(1, 1, flat),
    field: new WebGLRenderTarget(1, 1, motion),
    velocity,
    previousMatrices,
    splat,
    points,
    pointScene: new Scene().add(points),
    pointCamera: new OrthographicCamera(),
    quads: { generate: quad(generateShader), screen: quad(screenShader) },
    toDisplay: new OutputPass(),
    hud: createHud(),
  }
}

export function resizePipeline(pipeline, { width, height }, dpr) {
  const { frames, truth, raw, generated, field, points, hud } = pipeline
  const ratio = Math.min(dpr, Math.sqrt(MAX_PIXELS / (width * height)))
  // even, so the points cover every pixel
  const w = Math.max(2, Math.round((width * ratio) / 2) * 2)
  const h = Math.max(2, Math.round((height * ratio) / 2) * 2)
  for (const frame of [...frames, truth]) {
    frame.color.setSize(w, h)
    frame.motion.setSize(w, h)
  }
  raw.setSize(w, h)
  generated.setSize(w, h)
  field.setSize(w / 2, h / 2)
  points.geometry.setDrawRange(0, (w * h) / 4)
  hud.resize(width, height)
  forgetFrames(pipeline)
}

export function forgetFrames({ frames }) {
  for (const frame of frames) frame.index = null
}

function clearedTo(gl, color, alpha, work) {
  const oldColor = gl.getClearColor(new Color())
  const oldAlpha = gl.getClearAlpha()
  gl.setClearColor(color, alpha)
  work()
  gl.setClearColor(oldColor, oldAlpha)
}

function renderMotion(gl, scene, camera, pipeline, frame) {
  const { velocity } = pipeline
  const { autoUpdate } = gl.shadowMap
  scene.overrideMaterial = velocity
  gl.shadowMap.autoUpdate = false
  clearedTo(gl, BLACK, 1, () => {
    gl.setRenderTarget(frame.motion)
    gl.render(scene, camera)
  })
  gl.shadowMap.autoUpdate = autoUpdate
  scene.overrideMaterial = null
}

// draws one real frame together with its motion vectors, like a game does
function renderFrame(
  gl,
  scene,
  camera,
  pipeline,
  frame,
  { time, previousTime, before, ...options },
) {
  const { velocity, previousMatrices, raw, toDisplay, hud } = pipeline
  const { pose, bakedHud } = options
  pose(previousTime, time)
  scene.updateMatrixWorld()
  scene.traverse((object) => {
    if (!object.isMesh) return
    if (!previousMatrices.has(object)) previousMatrices.set(object, new Matrix4())
    previousMatrices.get(object).copy(object.matrixWorld)
  })
  pose(time, time)
  scene.updateMatrixWorld()

  frame.eye.copy(camera, false)
  frame.viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  gl.setRenderTarget(raw)
  gl.render(scene, camera)
  toDisplay.render(gl, frame.color, raw)
  paintHud(frame.hud, time)
  if (bakedHud) hud.render(gl, frame.color, frame.hud)

  const { uniforms } = velocity
  uniforms.far.value = camera.far
  uniforms.currentViewProjection.value.copy(frame.viewProjection)
  uniforms.previousViewProjection.value.copy((before ?? frame).viewProjection)
  renderMotion(gl, scene, camera, pipeline, frame)
}

// frames are drawn once and kept while they're needed
export function getFrame(gl, scene, camera, pipeline, index, newest, options) {
  const { frames } = pipeline
  const ready = frames.find((frame) => frame.index === index)
  if (ready) return ready
  const free = frames.find(
    (frame) => frame.index === null || frame.index > newest || frame.index < newest - 2,
  )
  const { frameTime } = options
  const time = index * frameTime
  renderFrame(gl, scene, camera, pipeline, free, {
    ...options,
    time,
    previousTime: time - frameTime,
    before: frames.find((frame) => frame.index === index - 1),
  })
  free.index = index
  return free
}

function generate(gl, pipeline, before, after, phase) {
  const { field, pointScene, pointCamera, splat, quads, generated } = pipeline
  splat.uniforms.motion.value = after.motion.texture
  splat.uniforms.phase.value = phase
  clearedTo(gl, BLACK, 0, () => {
    gl.setRenderTarget(field)
    gl.render(pointScene, pointCamera)
  })
  draw(gl, quads.generate, generated, {
    before: before.color.texture,
    after: after.color.texture,
    beforeMotion: before.motion.texture,
    afterMotion: after.motion.texture,
    field: field.texture,
    phase,
  })
}

function eyeBetween(before, after, phase) {
  const eye = after.clone()
  eye.position.lerpVectors(before.position, after.position, phase)
  eye.quaternion.slerpQuaternions(before.quaternion, after.quaternion, phase)
  eye.updateMatrixWorld()
  return eye
}

// puts the picture between `before` and `after` on the screen, or `after` itself at phase 1
export function present(gl, scene, pipeline, before, after, phase, options) {
  const { quads, generated, field, truth, hud } = pipeline
  const { view, bakedHud, frameTime } = options
  const real = phase === 1
  if (!real) generate(gl, pipeline, before, after, phase)
  if (!real && view === 'error') {
    const time = (before.index + phase) * frameTime
    renderFrame(gl, scene, eyeBetween(before.eye, after.eye, phase), pipeline, truth, {
      ...options,
      time,
      previousTime: time,
    })
  }
  const image = real ? after.color.texture : generated.texture
  draw(gl, quads.screen, null, {
    image,
    truth: real ? image : truth.color.texture,
    motion: real ? after.motion.texture : field.texture,
    view: VIEWS.indexOf(view),
  })
  if (!bakedHud && view === 'image') hud.render(gl, null, after.hud)
}

export function disposePipeline(pipeline) {
  const { frames, truth, raw, generated, field, velocity, splat, points, quads, toDisplay, hud } =
    pipeline
  for (const frame of [...frames, truth]) {
    frame.color.dispose()
    frame.motion.dispose()
    frame.hud.forEach(({ texture }) => texture.dispose())
  }
  for (const resource of [raw, generated, field, velocity, splat, points.geometry]) {
    resource.dispose()
  }
  for (const fsQuad of Object.values(quads)) {
    fsQuad.material.dispose()
    fsQuad.dispose()
  }
  toDisplay.dispose()
  hud.dispose()
}
