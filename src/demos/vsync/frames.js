export const REFRESH_RATES = [60, 120, 144]
export const MIN_FPS = 30
export const MAX_FPS = 200
export const SLOWDOWN = 50

const HISTORY = 200
// long enough to fill the history before anything is shown
const SETTLE = 400
const JITTER = 0.04
const EPSILON = 1e-6

const random = (seed) => {
  const value = Math.sin(seed * 127.1 + 3.7) * 43758.5453
  return value - Math.floor(value)
}

// how many refreshes one frame takes when it has to wait for the monitor
const refreshesPerFrame = (fps, hz) => Math.ceil(hz / fps - EPSILON)

export const waitsForMonitor = ({ mode, fps, hz }) =>
  mode === 'on' || (mode === 'adaptive' && fps >= hz)

// lag: from the moment a frame starts until it is replaced on the screen, taken halfway
export function measure({ mode, fps, hz }) {
  const synced = waitsForMonitor({ mode, fps, hz })
  const shown = synced ? hz / refreshesPerFrame(fps, hz) : fps
  return { shown, tears: synced ? 0 : fps, lag: 1500 / shown }
}

// real frames never take exactly the same time, but the wobble must not push
// a frame over a refresh that the chosen FPS should make
function renderTime(id, settings) {
  const { mode, fps, hz } = settings
  const refreshes = hz / fps
  let wobble = JITTER
  if (mode !== 'off') {
    const next = refreshesPerFrame(fps, hz)
    const earliest = waitsForMonitor(settings) ? next - 1 : 1
    wobble = Math.min(wobble, (1 - earliest / refreshes) * 0.9)
    if (waitsForMonitor(settings)) wobble = Math.min(wobble, next / refreshes - 1)
  }
  return (1000 / fps) * (1 + wobble * (random(id) * 2 - 1))
}

function startFrame(sim, start, settings) {
  const id = sim.nextId++
  sim.frames.push({ id, start, finish: start + renderTime(id, settings), flip: null })
}

// all times are in milliseconds, the monitor starts a new refresh at every multiple of 1000 / hz
export function createSimulation(settings, now = SETTLE) {
  const period = 1000 / settings.hz
  const start = Math.max(0, Math.floor((now - SETTLE) / period) * period)
  const sim = { now: start, period, nextId: 0, frames: [] }
  startFrame(sim, start, settings)
  advance(sim, now - start, settings)
  return sim
}

function flipTime({ finish }, lastFlip, period, mode) {
  if (mode === 'off') return finish
  const refresh = Math.ceil(finish / period - EPSILON) * period
  const missed = refresh - period > lastFlip + EPSILON
  return mode === 'adaptive' && missed ? finish : refresh
}

// two buffers: the next frame can only start once the finished one is handed over
export function advance(sim, ms, settings) {
  sim.now += ms
  for (;;) {
    const frame = sim.frames.at(-1)
    if (frame.flip === null) {
      if (frame.finish > sim.now) break
      const lastFlip = sim.frames.at(-2)?.flip ?? frame.start
      frame.flip = flipTime(frame, lastFlip, sim.period, settings.mode)
    }
    if (frame.flip > sim.now) break
    startFrame(sim, frame.flip, settings)
  }
  // keep one frame older than the history, it is still on the screen at its start
  while (sim.frames.length > 2 && sim.frames[1].flip < sim.now - HISTORY) sim.frames.shift()
}

// what the monitor draws between two moments, split wherever the game hands over a new frame
export function scanned(sim, from, to) {
  const parts = []
  for (const frame of sim.frames) {
    if (frame.flip === null || frame.flip >= to - EPSILON) break
    if (frame.flip <= from + EPSILON) parts.length = 0
    const start = Math.max(from, frame.flip)
    if (parts.length) parts.at(-1).to = start
    parts.push({ frame, from: start, to })
  }
  return parts
}

// the picture on the screen from top (0) to bottom (1). While the beam is on its way down,
// everything below it still shows the previous refresh
export function screenRows(sim, withBeam) {
  const { now, period } = sim
  const refresh = Math.floor(now / period + EPSILON) * period
  const beam = withBeam ? Math.max(0, (now - refresh) / period) : 0
  const rows = (start, from, to) =>
    scanned(sim, start + from * period, start + to * period).map((part) => ({
      frame: part.frame,
      top: (part.from - start) / period,
      bottom: (part.to - start) / period,
    }))
  return {
    beam,
    rows: [...(beam > 0 ? rows(refresh, 0, beam) : []), ...rows(refresh - period, beam, 1)],
  }
}
