import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { HalfFloatType, ShaderMaterial, WebGLRenderTarget } from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { measureShader, screenShader } from './adjust.js'

const SAMPLES = [160, 90]
const BARS = 32
const MEASURE_EVERY = 0.2 // seconds

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

function quad(fragmentShader) {
  return new FullScreenQuad(
    new ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false }),
  )
}

function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) {
    uniforms[name] ??= { value }
    uniforms[name].value = value
  }
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

function createPipeline(gl) {
  const samples = Math.min(4, gl.capabilities.maxSamples)
  return {
    scene: new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples }),
    // half float, so brightening the dark parts doesn't add stripes of its own
    tones: new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false }),
    small: new WebGLRenderTarget(...SAMPLES, { depthBuffer: false }),
    screen: quad(screenShader),
    measure: quad(measureShader),
    output: new OutputPass(),
  }
}

function count(pixels) {
  const bars = new Array(BARS).fill(0)
  let black = 0
  let white = 0
  for (let i = 0; i < pixels.length; i += 4) {
    bars[Math.min(BARS - 1, Math.floor((pixels[i] / 256) * BARS))]++
    if (pixels[i + 1] > 127) black++
    if (pixels[i + 2] > 127) white++
  }
  const total = pixels.length / 4
  return { bars: bars.map((bar) => bar / total), black: black / total, white: white / total }
}

// takes over rendering of its canvas. onMeasure gets the share of pixels lost at both ends
// and how the scene's tones are spread
function BrightnessView({ settings, reflection, onMeasure }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const measured = useRef({ at: 0, busy: false })

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    pipeline.scene.setSize(width, height)
    pipeline.tones.setSize(width, height)
  }, [pipeline, size, dpr])

  useEffect(
    () => () => {
      for (const target of [pipeline.scene, pipeline.tones, pipeline.small]) target.dispose()
      for (const fsQuad of [pipeline.screen, pipeline.measure]) {
        fsQuad.material.dispose()
        fsQuad.dispose()
      }
      pipeline.output.dispose()
    },
    [pipeline],
  )

  useFrame(({ scene, camera, clock }) => {
    const { scene: target, tones, small, screen, measure, output } = pipeline
    gl.setRenderTarget(target)
    gl.render(scene, camera)
    output.render(gl, tones, target)

    const state = measured.current
    if (onMeasure && !state.busy && clock.elapsedTime - state.at > MEASURE_EVERY) {
      state.at = clock.elapsedTime
      state.busy = true
      draw(gl, measure, small, { image: tones.texture, ...settings })
      const pixels = new Uint8Array(SAMPLES[0] * SAMPLES[1] * 4)
      gl.readRenderTargetPixelsAsync(small, 0, 0, ...SAMPLES, pixels)
        .then(() => onMeasure(count(pixels)))
        .catch(() => {}) // the page was closed while waiting
        .finally(() => {
          state.busy = false
        })
    }
    draw(gl, screen, null, { image: tones.texture, reflection, ...settings })
  }, 1)

  return null
}

export default BrightnessView
