import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  CubeCamera,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  ShaderMaterial,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { cubemapShader, FAR, NEAR, rayShader, ssrShader } from './shaders.js'

const PROBE = [0, 1.7, 1.5]

function createPipeline(gl, world) {
  const mipmaps = {
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  }
  const cube = new WebGLCubeRenderTarget(256, { ...mipmaps, magFilter: LinearFilter })
  const shared = {
    eye: { value: null },
    fromClip: { value: new Matrix4() },
    toClip: { value: new Matrix4() },
    probe: { value: cube.texture },
  }
  const quad = (shader, uniforms) =>
    new FullScreenQuad(
      new ShaderMaterial({
        ...shader,
        uniforms: { ...shared, ...uniforms },
        depthTest: false,
        depthWrite: false,
      }),
    )
  const seen = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
  })
  const output = new OutputPass()
  output.renderToScreen = true
  return {
    shared,
    cube,
    output,
    probeCamera: new CubeCamera(NEAR, FAR, cube),
    probed: null,
    targets: {
      seen,
      reflection: new WebGLRenderTarget(1, 1, { ...mipmaps, depthBuffer: false }),
      color: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        samples: Math.min(4, gl.capabilities.maxSamples),
      }),
    },
    quads: {
      cubemap: quad(cubemapShader),
      ssr: quad(ssrShader, {
        tColor: { value: seen.texture },
        tDepth: { value: seen.depthTexture },
        steps: { value: 32 },
        showMissing: { value: false },
      }),
      rt: quad(rayShader, world.rays),
    },
  }
}

function dispose({ targets, quads, cube, output }) {
  for (const target of Object.values(targets)) {
    target.depthTexture?.dispose()
    target.dispose()
  }
  for (const quad of Object.values(quads)) {
    quad.material.dispose()
    quad.dispose()
  }
  cube.dispose()
  output.dispose()
}

// taken once, like in games: whatever moves later isn't in it
function takeProbe(gl, scene, pipeline, world) {
  if (pipeline.probed === world.atlas) return
  pipeline.probed = world.atlas
  world.hero.visible = false
  pipeline.probeCamera.position.set(...PROBE)
  pipeline.probeCamera.update(gl, scene)
  world.hero.visible = true
}

function render(
  gl,
  scene,
  camera,
  pipeline,
  world,
  { method, steps, wetness, roughness, missing },
) {
  const { shared, targets, quads, output } = pipeline
  const { road } = world
  const on = method !== 'off'
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  road.wetness.value = wetness
  road.roughness.value = roughness
  road.zoom.value = camera.projectionMatrix.elements[5]
  road.reflecting.value = 0
  road.tReflection.value = null
  road.showMissing.value = false

  if (on) {
    takeProbe(gl, scene, pipeline, world)
    shared.eye.value = camera.position
    shared.toClip.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    shared.fromClip.value.copy(shared.toClip.value).invert()
    if (method === 'ssr') {
      const { uniforms } = quads.ssr.material
      uniforms.steps.value = steps
      uniforms.showMissing.value = missing
      gl.setRenderTarget(targets.seen)
      gl.render(scene, camera)
      gl.shadowMap.autoUpdate = false
    }
    world.rays.toHero.value.copy(world.hero.matrixWorld).invert()
    gl.setRenderTarget(targets.reflection)
    quads[method].render(gl)
    road.tReflection.value = targets.reflection.texture
    road.reflecting.value = 1
    road.showMissing.value = method === 'ssr' && missing
  }
  gl.setRenderTarget(targets.color)
  gl.render(scene, camera)
  gl.shadowMap.autoUpdate = true
  output.render(gl, null, targets.color)
}

function resize({ targets }, world, width, height, half) {
  const scale = half ? 2 : 1
  targets.seen.setSize(Math.ceil(width / scale), Math.ceil(height / scale))
  targets.reflection.setSize(Math.ceil(width / scale), Math.ceil(height / scale))
  targets.color.setSize(width, height)
  world.road.screen.value.set(width, height)
}

// takes over rendering of its canvas. method: off, cubemap, ssr or rt
function Reflections({ world, half, ...settings }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl, world), [gl, world])

  useEffect(() => () => dispose(pipeline), [pipeline])
  useEffect(() => {
    resize(pipeline, world, Math.round(size.width * dpr), Math.round(size.height * dpr), half)
  }, [pipeline, world, size, dpr, half])

  useFrame(({ scene, camera }) => render(gl, scene, camera, pipeline, world, settings), 1)
  return null
}

export default Reflections
