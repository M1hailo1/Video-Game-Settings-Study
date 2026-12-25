import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo } from 'react'
import {
  DataTexture,
  DepthTexture,
  HalfFloatType,
  MeshNormalMaterial,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { blurShader, METHODS, occlusionShader, QUALITY, showShader } from './shaders.js'

const quad = (shader) =>
  new FullScreenQuad(
    new ShaderMaterial({ ...shader, uniforms: UniformsUtils.clone(shader.uniforms) }),
  )

function createPipeline(gl) {
  const flat = { type: HalfFloatType, depthBuffer: false }
  const output = new OutputPass()
  output.renderToScreen = true
  const white = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  white.needsUpdate = true
  return {
    targets: {
      surface: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        depthTexture: new DepthTexture(1, 1),
      }),
      raw: new WebGLRenderTarget(1, 1, flat),
      occlusion: new WebGLRenderTarget(1, 1, flat),
      color: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        samples: Math.min(4, gl.capabilities.maxSamples),
      }),
    },
    quads: { occlusion: quad(occlusionShader), blur: quad(blurShader), show: quad(showShader) },
    normals: new MeshNormalMaterial(),
    output,
    white,
    shared: { tOcclusion: { value: white }, screen: { value: new Vector2(1, 1) } },
  }
}

function dispose({ targets, quads, normals, output, white }) {
  Object.values(targets).forEach((target) => {
    target.depthTexture?.dispose()
    target.dispose()
  })
  Object.values(quads).forEach((fsQuad) => {
    fsQuad.material.dispose()
    fsQuad.dispose()
  })
  normals.dispose()
  output.dispose()
  white.dispose()
}

function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) uniforms[name].value = value
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

// only the light that comes from everywhere gets darker, the sun stays as bright as it was
function receiveOcclusion(material, shared) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D tOcclusion;\nuniform vec2 screen;',
      )
      .replace(
        '#include <aomap_fragment>',
        `float screenOcclusion = texture2D(tOcclusion, gl_FragCoord.xy / screen).r;
        reflectedLight.indirectDiffuse *= screenOcclusion;
        reflectedLight.indirectSpecular *= screenOcclusion;`,
      )
  }
  material.needsUpdate = true
}

function renderSurface(gl, scene, camera, { targets, normals }) {
  const { background } = scene
  scene.background = null
  scene.overrideMaterial = normals
  gl.shadowMap.autoUpdate = false
  gl.setRenderTarget(targets.surface)
  gl.render(scene, camera)
  gl.shadowMap.autoUpdate = true
  scene.overrideMaterial = null
  scene.background = background
}

function renderLit(gl, scene, camera, { targets, shared, output }, occlusion) {
  shared.tOcclusion.value = occlusion
  gl.setRenderTarget(targets.color)
  gl.render(scene, camera)
  output.render(gl, null, targets.color)
}

// takes over rendering of its canvas. method: off, ssao, hbao or gtao
function AmbientOcclusion({ method, quality, radius, strength, half, blur, only }) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])

  useLayoutEffect(() => {
    scene.traverse(({ material }) => {
      if (material?.isMeshStandardMaterial) receiveOcclusion(material, pipeline.shared)
    })
  }, [scene, pipeline])

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    const { surface, raw, occlusion, color } = pipeline.targets
    for (const target of [surface, occlusion, color]) target.setSize(width, height)
    const scale = half ? 2 : 1
    raw.setSize(Math.ceil(width / scale), Math.ceil(height / scale))
    pipeline.shared.screen.value.set(width, height)
  }, [pipeline, size, dpr, half])

  useEffect(() => () => dispose(pipeline), [pipeline])

  useFrame(({ camera }) => {
    const { targets, quads, white } = pipeline
    const on = method !== 'off'

    if (on) {
      // depth and normals first, the lighting needs the finished occlusion
      renderSurface(gl, scene, camera, pipeline)
      const { samples, ...grid } = QUALITY[quality]
      const [rays, steps] = grid[method] ?? [1, 1]
      const surface = {
        tDepth: targets.surface.depthTexture,
        tNormal: targets.surface.texture,
        unproject: camera.projectionMatrixInverse,
      }
      draw(gl, quads.occlusion, targets.raw, {
        ...surface,
        project: camera.projectionMatrix,
        method: METHODS.indexOf(method),
        radius,
        samples,
        rays,
        steps,
      })
      draw(gl, quads.blur, targets.occlusion, {
        ...surface,
        tInput: targets.raw.texture,
        blur,
        strength,
      })
    }

    if (only) {
      draw(gl, quads.show, null, { tInput: on ? targets.occlusion.texture : white })
      return
    }
    renderLit(gl, scene, camera, pipeline, on ? targets.occlusion.texture : white)
  }, 1)

  return null
}

export default AmbientOcclusion
