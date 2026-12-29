import { measureCosts, repeats, sample } from '../playground/measure.js'
import { NO_LIMIT, PRESETS, sameProfile } from '../playground/profile.js'
import { fitProfile, gameTime } from './advice.js'

const ROUNDS = 3
const CLOSE_ENOUGH = 1.03

// Measures what the player would like, lowers it until it should fit and then measures the result.
// Estimates are never exact, so when it's still too slow, the next round aims lower
export async function findProfile(
  { wanted, goal, screen, game },
  { timer, show, report, stopped },
) {
  const found = await measureCosts(wanted, {
    timer,
    show,
    report: (done) => report(done * 0.8),
    stopped,
  })
  if (!found || stopped()) return null

  timer.wait(true)
  timer.extra = repeats(found.total)
  try {
    show(PRESETS.ultra)
    const measured = { ...found, ultra: await sample(timer) }
    let levels = wanted
    let time = gameTime(found.total, wanted, measured.ultra, game)
    let aim = goal
    for (let round = 0; round < ROUNDS && time > goal * CLOSE_ENOUGH; round++) {
      const next = fitProfile(wanted, measured, aim, { screen, game })
      if (round > 0 && sameProfile(next, levels)) break
      levels = next
      show({ ...levels, 'frame-rate-limit': NO_LIMIT })
      time = gameTime(await sample(timer), levels, measured.ultra, game)
      if (stopped()) return null
      report(0.85 + ((round + 1) / ROUNDS) * 0.15)
      aim *= goal / time
    }
    return { levels, time, measured }
  } finally {
    timer.wait(false)
    timer.extra = 0
  }
}
