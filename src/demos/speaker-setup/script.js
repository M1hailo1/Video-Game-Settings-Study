// the helicopter's rotor loop divides the radio loop, so one clock times both
export const LOOP = 12 // seconds, the radio chatter and one circle of the helicopter
export const ROTOR_LOOP = 4
export const BLADE_RATE = 5.5 // blade passes per second, a whole number of them per rotor loop

export const LINES = [
  { at: 0.8, seed: 5, syllables: 11, pitch: 140 },
  { at: 4.8, seed: 11, syllables: 9, pitch: 140 },
  { at: 8.4, seed: 17, syllables: 11, pitch: 140 },
]

// the helicopter starts straight ahead and circles to the right, around the couch
export const helicopterAngle = (time) => (time / LOOP) * 360
