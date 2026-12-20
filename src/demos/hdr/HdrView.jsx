import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, FloatType, HalfFloatType, ShaderMaterial, WebGLRenderTarget } from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { displayShader, measureShader } from './display.js'
import { drawHud } from './hud.js'

const SAMPLES = [160, 90]
const MEASURE_EVERY = 0.2 // seconds
const POINT_EVERY = 0.08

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
  const numbers = { type: FloatType, depthBuffer: false }
  return {
    scene: new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples }),
    small: new WebGLRenderTarget(...SAMPLES, numbers),
    pixel: new WebGLRenderTarget(1, 1, numbers),
    display: quad(displayShader),
    measure: quad(measureShader),
  }
}

function summarize(values) {
  let brightest = 0
  let lost = 0
  for (let i = 0; i < values.length; i += 4) {
    brightest = Math.max(brightest, values[i])
    lost += values[i + 3]
  }
  return { brightest, lost: lost / (values.length / 4) }
}

// takes over rendering of its canvas. onMeasure gets the numbers for the panel,
// onPoint the nits under the mouse, or null when it's not over the scene
function HdrView({ settings, map, onMeasure, onPoint }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const surface = useThree((state) => state.events.connected)
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const hud = useMemo(
    () => new CanvasTexture(drawHud(size.width, size.height, dpr)),
    [size.width, size.height, dpr],
  )
  const mouse = useRef(null)
  const timers = useRef({ small: { at: 0, busy: false }, pixel: { at: 0, busy: false } })

  useEffect(() => () => hud.dispose(), [hud])

  useEffect(() => {
    pipeline.scene.setSize(Math.round(size.width * dpr), Math.round(size.height * dpr))
  }, [pipeline, size, dpr])

  useEffect(
    () => () => {
      for (const target of [pipeline.scene, pipeline.small, pipeline.pixel]) target.dispose()
      for (const fsQuad of [pipeline.display, pipeline.measure]) {
        fsQuad.material.dispose()
        fsQuad.dispose()
      }
    },
    [pipeline],
  )

  useEffect(() => {
    if (!onPoint || !surface) return
    const leave = () => {
      mouse.current = null
      onPoint(null)
    }
    const move = (event) => {
      if (event.buttons || event.pointerType === 'touch') return leave()
      const box = surface.getBoundingClientRect()
      mouse.current = { x: event.clientX - box.left, y: event.clientY - box.top, box }
    }
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerleave', leave)
    return () => {
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', leave)
    }
  }, [surface, onPoint])

  useFrame(({ scene, camera, clock }) => {
    const { scene: target, display, measure } = pipeline
    const values = { image: target.texture, hud, ...settings }
    gl.setRenderTarget(target)
    gl.render(scene, camera)

    // reads numbers back from the GPU without making the frame wait for them
    const read = (name, every, [width, height], point, done) => {
      const timer = timers.current[name]
      if (timer.busy || clock.elapsedTime - timer.at < every) return
      timer.at = clock.elapsedTime
      timer.busy = true
      draw(gl, measure, pipeline[name], { ...values, point })
      const numbers = new Float32Array(width * height * 4)
      gl.readRenderTargetPixelsAsync(pipeline[name], 0, 0, width, height, numbers)
        .then(() => done(numbers))
        .catch(() => {}) // the page was closed while waiting
        .finally(() => {
          timer.busy = false
        })
    }
    if (onMeasure) {
      read('small', MEASURE_EVERY, SAMPLES, [-1, -1], (numbers) => onMeasure(summarize(numbers)))
    }
    if (onPoint && mouse.current) {
      const { x, y, box } = mouse.current
      read('pixel', POINT_EVERY, [1, 1], [x / box.width, 1 - y / box.height], (numbers) => {
        const [wanted, sdr, shown] = numbers
        if (mouse.current) onPoint({ x, y, flip: x > box.width - 220, wanted, sdr, shown })
      })
    }
    draw(gl, display, null, { ...values, map })
  }, 1)

  return null
}

export default HdrView
