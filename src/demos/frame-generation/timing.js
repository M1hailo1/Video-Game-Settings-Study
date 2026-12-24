export const BASES = [15, 30, 60]
export const MULTIPLIERS = [1, 2, 3, 4]
export const SLOWDOWN = 20

const slotTime = ({ base, multiplier }) => 1000 / base / multiplier

// which picture is on the screen at the moment `now`. Frame n is drawn from n to n + 1 (in frame
// times), and only then can the ones between n - 1 and n be made, so they're shown before it.
// phase 1 is the drawn frame itself, less than 1 is a generated one
export function shownAt(now, settings) {
  const slot = Math.floor(now / slotTime(settings) + 1e-6)
  const { multiplier } = settings
  return {
    slot,
    frame: Math.floor(slot / multiplier) - 1,
    phase: ((slot % multiplier) + 1) / multiplier,
  }
}

// the moment in the middle of the next or previous picture
export function step(now, settings, direction) {
  const { slot } = shownAt(now, settings)
  return Math.max(slot + direction + 0.5, 4 * settings.multiplier) * slotTime(settings)
}

export const slotStart = (slot, settings) => slot * slotTime(settings)

// from the moment the game reads the controls until that frame is on the screen, in milliseconds
export function inputLag({ base, multiplier }) {
  const frame = 1000 / base
  return frame + (frame * (multiplier - 1)) / multiplier
}
