import { MEASURED, NO_LIMIT } from './profile.js'

const SETTLE = 10 // frames, until everything of the new setting is in place
const RESULTS = 24
const PATIENCE = 2500 // ms
const BUSY = 9 // ms of work in every frame

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

export async function sample(timer) {
  // nothing is drawn while the window is hidden, so what was interrupted is measured again
  let interrupted = false
  const onChange = () => (interrupted = true)
  document.addEventListener('visibilitychange', onChange)
  try {
    do {
      interrupted = false
      for (let i = 0; i < SETTLE; i++) await nextFrame()
      timer.reset()
      const start = performance.now()
      while (timer.latest('frame').count < RESULTS && performance.now() - start < PATIENCE) {
        await nextFrame()
      }
    } while (interrupted)
  } finally {
    document.removeEventListener('visibilitychange', onChange)
  }
  return timer.value('frame') ?? 0
}

// how many more times to draw a frame that takes this long
export const repeats = (time) => Math.min(5, Math.max(0, Math.round(BUSY / Math.max(time, 1)) - 1))

// Turns one setting at a time all the way down and looks how much sooner the frame is done.
// The whole profile is measured again before every setting, because graphics cards change their speed
// all the time. They also slow down when there is little to do, which would make a lighter frame look
// as slow as a heavy one, so every frame is drawn a few times to keep the card busy. show() puts a profile on the screen, report() gets the progress from 0 to 1
export async function measureCosts(profile, { timer, show, report, stopped }) {
  const base = { ...profile, 'frame-rate-limit': NO_LIMIT }
  const active = MEASURED.filter((id) => profile[id] > 0)
  const costs = []
  let total = 0
  timer.wait(true)
  try {
    show(base)
    const first = await sample(timer)
    timer.extra = repeats(first)
    for (const [i, id] of active.entries()) {
      show(base)
      const full = await sample(timer)
      show({ ...base, [id]: 0 })
      const without = await sample(timer)
      if (stopped()) return null
      costs.push({ id, time: Math.max(0, full - without) })
      total += full / active.length
      report((i + 1) / active.length)
    }
  } finally {
    timer.wait(false)
    timer.extra = 0
    show(null)
  }
  return { total, costs: costs.sort((a, b) => b.time - a.time) }
}
