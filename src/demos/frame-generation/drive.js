const SPEED = 30 // m/s
const CHANGE = 2.5
const RHYTHM = 0.6

export const speedAt = (time) => SPEED + CHANGE * Math.sin((time / 1000) * RHYTHM)

// metres driven until that moment
export function distanceAt(time) {
  const seconds = time / 1000
  return SPEED * seconds + (CHANGE / RHYTHM) * (1 - Math.cos(seconds * RHYTHM))
}
