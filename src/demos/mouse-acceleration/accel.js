export const TARGET = 60 // degrees to the right of the start
export const REACH = 10 // cm, the movement the hand has learned
const PER_CM = TARGET / REACH

// at this hand speed the turn is the same with and without acceleration
const NEUTRAL = 35 // cm/s
const LOW = 0.55
export const MAX_GAIN = 2.5
export const FASTEST = 160 // cm/s, the right edge of the graph

export const TEMPOS = { slow: 1, medium: 0.41, fast: 0.15 } // seconds for the whole movement
export const COLORS = { slow: '#6fb7ff', medium: '#4fd1c5', fast: '#ff9a4d', free: '#e8eaf0' }

// how many times more the camera turns, compared with no acceleration
export const gainAt = (speed, on) =>
  on ? Math.min(MAX_GAIN, LOW + ((1 - LOW) * speed) / NEUTRAL) : 1

export const turnBy = (cm, speed, on) => cm * PER_CM * gainAt(speed, on)

// a hand starts and stops gently, t and the result go from 0 to 1
export const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10)

// degrees for the learned movement when it takes `time` seconds
export function turnFor(time, on) {
  const steps = 200
  let turn = 0
  for (let i = 0; i < steps; i++) {
    const cm = REACH * (ease((i + 1) / steps) - ease(i / steps))
    turn += turnBy(cm, cm / (time / steps), on)
  }
  return turn
}
