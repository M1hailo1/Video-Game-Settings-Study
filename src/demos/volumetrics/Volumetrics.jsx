import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import {
  Color,
  DepthTexture,
  HalfFloatType,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'
import { blurShader, marchShader, mixShader, MODES } from './shaders.js'

const FOG_COLOR = new Color('#1c2a42').multiplyScalar(1.5)
const GLOW = 7 // real fog scatters far more often than once, this makes up for it
const SIDEWAYS = new Vector2(1, 0)
const UPWARDS = new Vector2(0, 1)

const quad = (shader) =>
  new FullScreenQuad(
    new ShaderMaterial({ ...shader, uniforms: UniformsUtils.clone(shader.uniforms) }),
  )

function createPipeline(gl) {
  const flat = { type: HalfFloatType, depthBuffer: false }
  const output = new OutputPass()
  // only the lamps themselves are bright enough for this, at every quality level
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.22, 0.35, 1.4)
  const spots = (create) => Array.from({ length: 6 }, create)
  return {
    targets: {
      color: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        samples: Math.min(4, gl.capabilities.maxSamples),
        depthTexture: new DepthTexture(1, 1),
      }),
      fog: new WebGLRenderTarget(1, 1, flat),
      spare: new WebGLRenderTarget(1, 1, flat),
      mixed: new WebGLRenderTarget(1, 1, flat),
      final: new WebGLRenderTarget(1, 1, { depthBuffer: false }),
    },
    quads: {
      march: quad(marchShader),
      blur: quad(blurShader),
      mix: quad(mixShader),
      smooth: quad(FXAAShader),
    },
    output,
    bloom,
    values: {
      moonDirection: new Vector3(),
      moonColor: new Color(),
      spotPositions: spots(() => new Vector3()),
      spotDirections: spots(() => new Vector3()),
      spotColors: spots(() => new Color()),
      spotCones: spots(() => new Vector2()),
      smoke: new Vector4(),
      texel: new Vector2(),
    },
  }
}

function dispose({ targets, quads, output, bloom }) {
  Object.values(targets).forEach((target) => {
    target.depthTexture?.dispose()
    target.dispose()
  })
  Object.values(quads).forEach((fsQuad) => {
    fsQuad.material.dispose()
    fsQuad.dispose()
  })
  output.dispose()
  bloom.dispose()
}

function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) uniforms[name].value = value
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

// the fog reads the same lights and shadow maps that light the street
function readLights({ moon, lamp, headlights, posts, lure }, values) {
  const shadowed = [lamp, ...headlights]
  values.moonDirection.copy(moon.position).sub(moon.target.position).normalize()
  values.moonColor.copy(moon.color).multiplyScalar(moon.intensity * GLOW * 0.4)
  ;[...shadowed, ...posts, lure].forEach((light, i) => {
    values.spotPositions[i].copy(light.position)
    values.spotColors[i].copy(light.color).multiplyScalar(light.intensity * GLOW)
    if (light === lure) {
      values.spotDirections[i].set(0, 1, 0)
      values.spotCones[i].set(-3, -2)
      return
    }
    values.spotDirections[i].copy(light.target.position).sub(light.position).normalize()
    values.spotCones[i].set(Math.cos(light.angle), Math.cos(light.angle * (1 - light.penumbra)))
  })
  const map = (light) => light.shadow.map?.depthTexture ?? null
  const { texel: _, ...march } = values
  return {
    ...march,
    moonMap: map(moon),
    moonMatrix: moon.shadow.matrix,
    lampMap: map(lamp),
    leftMap: map(headlights[0]),
    rightMap: map(headlights[1]),
    spotMatrices: shadowed.map((light) => light.shadow.matrix),
  }
}

// takes over rendering of its canvas. mode: off, plain or volumetric
function Volumetrics({
  lights,
  night,
  mode,
  steps,
  scale,
  cleanup,
  density,
  forward,
  only,
  onSize,
}) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])

  useEffect(() => {
    const width = Math.max(1, Math.round(size.width * dpr))
    const height = Math.max(1, Math.round(size.height * dpr))
    const small = [Math.ceil(width / scale), Math.ceil(height / scale)]
    const { color, mixed, final, fog, spare } = pipeline.targets
    for (const target of [color, mixed, final]) target.setSize(width, height)
    for (const target of [fog, spare]) target.setSize(...small)
    pipeline.bloom.setSize(width, height)
    onSize?.(small[0] * small[1])
  }, [pipeline, size, dpr, scale, onSize])

  useEffect(() => () => dispose(pipeline), [pipeline])

  useFrame(({ camera }) => {
    const { targets, quads, output, bloom, values } = pipeline
    gl.setRenderTarget(targets.color)
    gl.render(scene, camera)

    const surface = {
      tDepth: targets.color.depthTexture,
      unproject: camera.projectionMatrixInverse,
    }
    if (mode === 'volumetric') {
      const { x, z, burn } = night.creature
      values.smoke.set(x, 1.5, z, burn * 0.9)
      draw(gl, quads.march, targets.fog, {
        ...surface,
        ...readLights(lights, values),
        cameraWorld: camera.matrixWorld,
        fogColor: FOG_COLOR,
        steps,
        noise: cleanup !== 'none',
        density,
        forward,
      })
      if (cleanup === 'blur') {
        for (const [from, to, along] of [
          [targets.fog, targets.spare, SIDEWAYS],
          [targets.spare, targets.fog, UPWARDS],
        ]) {
          draw(gl, quads.blur, to, { ...surface, tInput: from.texture, along })
        }
      }
    }
    draw(gl, quads.mix, targets.mixed, {
      ...surface,
      tColor: targets.color.texture,
      tFog: targets.fog.texture,
      mode: MODES.indexOf(mode),
      only,
      density,
      fogColor: FOG_COLOR,
    })
    if (!only) bloom.render(gl, null, targets.mixed, 0, false)
    output.render(gl, targets.final, targets.mixed)
    // fog goes on after the multisampling, so its edges need smoothing of their own
    const { width, height } = targets.final
    draw(gl, quads.smooth, null, {
      tDiffuse: targets.final.texture,
      resolution: values.texel.set(1 / width, 1 / height),
    })
  }, 1)

  return null
}

export default Volumetrics
