import {
  Color,
  DoubleSide,
  HalfFloatType,
  Matrix4,
  NearestFilter,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { blurShader, neighbourMaxShader, TILE, tileMaxShader, velocityShader } from './shaders.js'

const BYTES_PER_TEXEL = 8 // half float RGBA
const SOFT_DEPTH = 0.5 // metres
const NO_MOTION = new Color(0, 0, 1) // no velocity, as far away as possible

function makeTarget(options) {
  return new WebGLRenderTarget(1, 1, { type: HalfFloatType, ...options })
}

function material(shader) {
  return new ShaderMaterial({ ...shader, uniforms: UniformsUtils.clone(shader.uniforms) })
}

export function createPipeline(gl) {
  const nearest = { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false }
  const targets = {
    color: makeTarget({ samples: Math.min(4, gl.capabilities.maxSamples) }),
    velocity: makeTarget({ minFilter: NearestFilter, magFilter: NearestFilter }),
    tilesAcross: makeTarget(nearest),
    tiles: makeTarget(nearest),
    neighbours: makeTarget(nearest),
    blurred: makeTarget({ depthBuffer: false }),
  }

  const velocity = material(velocityShader)
  velocity.side = DoubleSide
  velocity.uniforms.previousModelMatrix.value = new Matrix4()
  velocity.uniforms.previousViewProjection.value = new Matrix4()
  velocity.uniforms.pixelScale.value = new Vector2()
  const tileMax = material(tileMaxShader)
  tileMax.uniforms.inputSize.value = new Vector2()
  tileMax.uniforms.direction.value = new Vector2()
  const neighbourMax = material(neighbourMaxShader)
  neighbourMax.uniforms.inputSize.value = new Vector2()
  const blur = material(blurShader)
  blur.uniforms.resolution.value = new Vector2()

  const pipeline = {
    targets,
    velocity,
    previous: new WeakMap(),
    previousViewProjection: new Matrix4(),
    hasPrevious: false,
    quads: {
      tileMax: new FullScreenQuad(tileMax),
      neighbourMax: new FullScreenQuad(neighbourMax),
      blur: new FullScreenQuad(blur),
    },
    output: new OutputPass(),
  }

  // three calls this per object just before uploading uniforms, even for an override material
  velocity.onBeforeRender = (renderer, scene, camera, geometry, object) => {
    const before = pipeline.hasPrevious && pipeline.previous.get(object)
    velocity.uniforms.previousModelMatrix.value.copy(before || object.matrixWorld)
    velocity.uniformsNeedUpdate = true
  }
  pipeline.output.renderToScreen = true
  return pipeline
}

export function resize(pipeline, width, height, strength) {
  const { targets } = pipeline
  const tilesX = Math.ceil(width / TILE)
  const tilesY = Math.ceil(height / TILE)
  targets.color.setSize(width, height)
  targets.velocity.setSize(width, height)
  targets.blurred.setSize(width, height)
  targets.tilesAcross.setSize(tilesX, height)
  targets.tiles.setSize(tilesX, tilesY)
  targets.neighbours.setSize(tilesX, tilesY)
  // NDC to pixels is size / 2, and the blur runs half the motion each way
  pipeline.velocity.uniforms.pixelScale.value.set(width / 4, height / 4).multiplyScalar(strength)
  pipeline.quads.blur.material.uniforms.resolution.value.set(width, height)

  // the colour target isn't counted: the image is drawn into it with motion blur off too
  const texels = width * height * 2 + tilesX * height + tilesX * tilesY * 2
  return (texels * BYTES_PER_TEXEL) / 1024 ** 2
}

// fresh: matrices saved before blur was turned off are stale, so start over.
// recall: fills in the previous frame itself, instead of the one saved below
export function renderVelocity(gl, scene, camera, pipeline, fresh, recall) {
  const { velocity, previous } = pipeline
  if (fresh) pipeline.hasPrevious = false
  if (!pipeline.hasPrevious) {
    pipeline.previousViewProjection.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    )
  }
  if (recall) {
    recall()
    pipeline.hasPrevious = true
  }
  velocity.uniforms.previousViewProjection.value.copy(pipeline.previousViewProjection)
  velocity.uniforms.far.value = camera.far

  const background = scene.background
  const clearColor = gl.getClearColor(new Color())
  const clearAlpha = gl.getClearAlpha()
  scene.background = null
  scene.overrideMaterial = velocity
  const shadows = gl.shadowMap.autoUpdate
  gl.shadowMap.autoUpdate = false
  gl.setClearColor(NO_MOTION, 1)
  gl.setRenderTarget(pipeline.targets.velocity)
  gl.render(scene, camera)
  scene.overrideMaterial = null
  gl.shadowMap.autoUpdate = shadows
  scene.background = background
  gl.setClearColor(clearColor, clearAlpha)

  // this frame becomes "the previous frame" for the next one
  pipeline.previousViewProjection.multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse,
  )
  scene.traverse((object) => {
    if (!object.isMesh) return
    if (!previous.has(object)) previous.set(object, new Matrix4())
    previous.get(object).copy(object.matrixWorld)
  })
  pipeline.hasPrevious = true
}

function renderPass(gl, quad, target) {
  gl.setRenderTarget(target)
  quad.render(gl)
}

export function renderBlur(gl, pipeline, { samples, showVelocity = false, image }) {
  const { targets, quads } = pipeline
  const tileMax = quads.tileMax.material.uniforms
  tileMax.tInput.value = targets.velocity.texture
  tileMax.inputSize.value.set(targets.velocity.width, targets.velocity.height)
  tileMax.direction.value.set(1, 0)
  renderPass(gl, quads.tileMax, targets.tilesAcross)
  tileMax.tInput.value = targets.tilesAcross.texture
  tileMax.inputSize.value.set(targets.tilesAcross.width, targets.tilesAcross.height)
  tileMax.direction.value.set(0, 1)
  renderPass(gl, quads.tileMax, targets.tiles)

  const neighbourMax = quads.neighbourMax.material.uniforms
  neighbourMax.tInput.value = targets.tiles.texture
  neighbourMax.inputSize.value.set(targets.tiles.width, targets.tiles.height)
  renderPass(gl, quads.neighbourMax, targets.neighbours)

  const blur = quads.blur.material.uniforms
  blur.tColor.value = image ?? targets.color.texture
  blur.tVelocity.value = targets.velocity.texture
  blur.tNeighbour.value = targets.neighbours.texture
  blur.samples.value = samples
  blur.softDepth.value = SOFT_DEPTH / pipeline.velocity.uniforms.far.value
  blur.showVelocity.value = showVelocity
  renderPass(gl, quads.blur, targets.blurred)
}

export function dispose(pipeline) {
  Object.values(pipeline.targets).forEach((target) => target.dispose())
  Object.values(pipeline.quads).forEach((quad) => {
    quad.material.dispose()
    quad.dispose()
  })
  pipeline.velocity.dispose()
  pipeline.output.dispose()
}
