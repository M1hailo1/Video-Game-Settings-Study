import { createGpuTimer } from '../demos/upscaling/gpuTimer.js'

const REPEATS = 4

// Works like createGpuTimer. Where the browser hides the real times (Firefox, some drivers), it waits
// for the graphics card to finish and uses the clock instead, but only while something is measured.
// extra is how many more times each frame is drawn, see measure.js
export function createFrameTimer(gl) {
  const timer = createGpuTimer(gl)
  if (timer.available) {
    return { ...timer, extra: 0, dispose: () => timer.reset(), wait: () => {} }
  }

  const context = gl.getContext()
  const pixel = new Uint8Array(4)
  let results = []
  let waiting = false
  const finish = () => context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel)
  return {
    available: false,
    extra: 0,
    measure(name, work) {
      if (!waiting) return work()
      finish()
      const start = performance.now()
      // browsers round the clock, so one frame alone would be too short to measure
      for (let i = 0; i < REPEATS; i++) work()
      finish()
      results.push((performance.now() - start) / REPEATS)
    },
    value: () => [...results].sort((a, b) => a - b)[Math.floor(results.length / 2)] ?? null,
    latest: () => ({ time: results.at(-1), count: results.length }),
    reset: () => (results = []),
    wait: (on) => (waiting = on),
    dispose: () => {},
  }
}
