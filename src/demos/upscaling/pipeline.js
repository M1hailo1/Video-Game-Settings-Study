import {
  Color,
  DoubleSide,
  HalfFloatType,
  Matrix4,
  NearestFilter,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { LOUPE_BOX, LOUPE_MARGIN } from '../street/loupe.js'
import { createGpuTimer } from './gpuTimer.js'
import {
  fullScreenVertex,
  loadShader,
  screenShader,
  sharpenShader,
  spatialShader,
  temporalShader,
  untoneShader,
  velocityShader,
} from './shaders.js'

function halton(index, base) {
  let fraction = 1
  let result = 0
  while (index > 0) {
    fraction /= base
    result += fraction * (index % base)
    index = Math.floor(index / base)
  }
  return result
}

export function quad(fragmentShader) {
  return new FullScreenQuad(
    new ShaderMaterial({
      vertexShader: fullScreenVertex,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  )
}

export function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) {
    uniforms[name] ??= { value }
    uniforms[name].value = value
  }
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

// a full-size frame of the demanding game should take this long on any graphics card
const DEMANDING_FRAME = 25 // ms
const CALIBRATION = 400 // measured frames, the card needs a while to speed up

export function createPipeline(gl) {
  const hdr = { type: HalfFloatType, depthBuffer: false }
  const flat = { depthBuffer: false }
  const motion = { type: HalfFloatType, minFilter: NearestFilter, magFilter: NearestFilter }
  const small = {
    // spatial methods and the native picture get MSAA, temporal ones smooth edges on their own
    smoothed: new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      samples: Math.min(4, gl.capabilities.maxSamples),
    }),
    raw: new WebGLRenderTarget(1, 1, { type: HalfFloatType }),
    velocity: new WebGLRenderTarget(1, 1, motion),
    previousVelocity: new WebGLRenderTarget(1, 1, motion),
    drawn: new WebGLRenderTarget(1, 1, flat),
  }
  const large = {
    history: new WebGLRenderTarget(1, 1, hdr),
    nextHistory: new WebGLRenderTarget(1, 1, hdr),
    linear: new WebGLRenderTarget(1, 1, hdr),
    upscaled: new WebGLRenderTarget(1, 1, flat),
    sharpened: new WebGLRenderTarget(1, 1, flat),
  }

  const velocity = new ShaderMaterial({ ...velocityShader, side: DoubleSide })
  velocity.uniforms = {
    currentViewProjection: { value: new Matrix4() },
    previousViewProjection: { value: new Matrix4() },
    previousModelMatrix: { value: new Matrix4() },
    far: { value: 1 },
  }
  const previousMatrices = new WeakMap()
  // three calls this for each object just before it uploads the uniforms
  velocity.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    const before = previousMatrices.get(object) ?? object.matrixWorld
    velocity.uniforms.previousModelMatrix.value.copy(before)
    velocity.uniformsNeedUpdate = true
  }

  const timer = createGpuTimer(gl)
  return {
    small,
    large,
    velocity,
    previousMatrices,
    quads: {
      load: quad(loadShader),
      temporal: quad(temporalShader),
      untone: quad(untoneShader),
      spatial: quad(spatialShader),
      sharpen: quad(sharpenShader),
      screen: quad(screenShader(LOUPE_MARGIN, LOUPE_BOX)),
    },
    toDisplay: new OutputPass(),
    timer,
    inputSize: new Vector2(1, 1),
    outputSize: new Vector2(1, 1),
    jitter: new Vector2(),
    // without measuring there's only a careful guess
    load: { steps: timer.available ? 20 : 400, tried: 0, seen: 0 },
    frame: 0,
    fresh: true, // no usable history yet
  }
}

export function resizePipeline(pipeline, width, height, scale) {
  const { small, large, inputSize, outputSize } = pipeline
  outputSize.set(width, height)
  inputSize.set(Math.round(width * scale), Math.round(height * scale))
  Object.values(small).forEach((target) => target.setSize(inputSize.x, inputSize.y))
  Object.values(large).forEach((target) => target.setSize(width, height))
  restart(pipeline)
}

// forgets the collected frames, e.g. after the method changes
export function restart(pipeline) {
  pipeline.fresh = true
  pipeline.frame = 0
  pipeline.timer.reset()
  pipeline.load.seen = 0
}

// finds out once how much work this card can take. Later it stays the same for every quality,
// so the differences between them are really measured
function calibrate({ load, timer, inputSize, outputSize }) {
  const { time, count } = timer.latest('scene')
  if (load.tried >= CALIBRATION || count === load.seen || !time) return
  load.seen = count
  load.tried++
  const share = (inputSize.x * inputSize.y) / (outputSize.x * outputSize.y)
  const change = (DEMANDING_FRAME * share) / time
  const limit = load.tried < 60 ? 1.2 : 1.04
  load.steps = Math.ceil(load.steps * Math.min(Math.max(change, 1 / limit), limit))
}

function renderScene(gl, scene, camera, pipeline, target, demanding) {
  const { timer, load, quads, small } = pipeline
  if (demanding) calibrate(pipeline)
  timer.measure('scene', () => {
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    if (demanding) draw(gl, quads.load, small.drawn, { steps: load.steps })
  })
}

function renderVelocity(gl, scene, camera, pipeline) {
  const { velocity, small, fresh } = pipeline
  ;[small.velocity, small.previousVelocity] = [small.previousVelocity, small.velocity]
  velocity.uniforms.far.value = camera.far
  if (fresh) {
    velocity.uniforms.previousViewProjection.value.copy(
      velocity.uniforms.currentViewProjection.value,
    )
  }

  const { background } = scene
  const { autoUpdate } = gl.shadowMap
  const clearColor = gl.getClearColor(new Color())
  const clearAlpha = gl.getClearAlpha()
  scene.background = null
  scene.overrideMaterial = velocity
  gl.shadowMap.autoUpdate = false
  gl.setClearColor('#000000', 1)
  gl.setRenderTarget(small.velocity)
  gl.render(scene, camera)
  gl.setClearColor(clearColor, clearAlpha)
  gl.shadowMap.autoUpdate = autoUpdate
  scene.overrideMaterial = null
  scene.background = background
}

// this frame becomes the previous one
function rememberFrame(scene, pipeline) {
  const { velocity, previousMatrices } = pipeline
  velocity.uniforms.previousViewProjection.value.copy(velocity.uniforms.currentViewProjection.value)
  scene.traverse((object) => {
    if (!object.isMesh) return
    if (!previousMatrices.has(object)) previousMatrices.set(object, new Matrix4())
    previousMatrices.get(object).copy(object.matrixWorld)
  })
  pipeline.fresh = false
}

function renderTemporal(gl, scene, camera, pipeline, demanding) {
  const { small, large, quads, inputSize, outputSize, jitter, timer, velocity, toDisplay } =
    pipeline
  // every frame looks a fraction of a pixel to the side, so together they cover the whole output
  const ratio = outputSize.x / inputSize.x
  const steps = Math.ceil(8 * ratio * ratio)
  const index = (pipeline.frame % steps) + 1
  jitter.set(halton(index, 2) - 0.5, halton(index, 3) - 0.5)
  pipeline.frame++

  camera.updateMatrixWorld()
  velocity.uniforms.currentViewProjection.value.multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse,
  )
  const { x: width, y: height } = inputSize
  camera.setViewOffset(width, height, jitter.x, -jitter.y, width, height)
  renderScene(gl, scene, camera, pipeline, small.raw, demanding)
  timer.measure('upscaling', () => {
    renderVelocity(gl, scene, camera, pipeline)
    draw(gl, quads.temporal, large.nextHistory, {
      current: small.raw.texture,
      velocity: small.velocity.texture,
      previousVelocity: small.previousVelocity.texture,
      history: large.history.texture,
      inputSize,
      outputSize,
      jitter,
      reset: pipeline.fresh,
    })
    ;[large.history, large.nextHistory] = [large.nextHistory, large.history]
    draw(gl, quads.untone, large.linear, { image: large.history.texture })
  })
  camera.clearViewOffset()
  rememberFrame(scene, pipeline)
  toDisplay.render(gl, small.drawn, small.raw)
  toDisplay.render(gl, large.upscaled, large.linear)
}

function renderSpatial(gl, scene, camera, pipeline, method, demanding) {
  const { small, large, quads, inputSize, timer, toDisplay } = pipeline
  renderScene(gl, scene, camera, pipeline, small.smoothed, demanding)
  toDisplay.render(gl, small.drawn, small.smoothed)
  if (method === 'spatial') {
    timer.measure('upscaling', () => {
      draw(gl, quads.spatial, large.upscaled, { image: small.drawn.texture, inputSize })
    })
  }
}

// method: 'native' | 'stretch' | 'spatial' | 'temporal'
export function renderFrame(gl, scene, camera, pipeline, options) {
  const { method, sharpness, view, loupe, demanding } = options
  const { small, large, quads, outputSize, timer } = pipeline
  let finished = small.drawn
  if (method === 'temporal') renderTemporal(gl, scene, camera, pipeline, demanding)
  else renderSpatial(gl, scene, camera, pipeline, method, demanding)

  if (method === 'spatial' || method === 'temporal') {
    finished = large.upscaled
    if (sharpness > 0) {
      timer.measure('sharpening', () => {
        draw(gl, quads.sharpen, large.sharpened, { image: finished.texture, sharpness })
      })
      finished = large.sharpened
    }
  }
  draw(gl, quads.screen, null, {
    drawn: small.drawn.texture,
    finished: finished.texture,
    velocity: small.velocity.texture,
    outputSize,
    view,
    loupe: Boolean(loupe),
    ...loupe,
  })
}

export function disposePipeline(pipeline) {
  const targets = [...Object.values(pipeline.small), ...Object.values(pipeline.large)]
  targets.forEach((target) => target.dispose())
  Object.values(pipeline.quads).forEach((fsQuad) => {
    fsQuad.material.dispose()
    fsQuad.dispose()
  })
  pipeline.velocity.dispose()
  pipeline.toDisplay.dispose()
  pipeline.timer.dispose()
}
