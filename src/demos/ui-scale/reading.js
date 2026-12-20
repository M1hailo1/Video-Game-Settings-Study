import { SMALLEST_TEXT } from './gameScreen.js'

// sizes of the picture and distances are in meters
export const DEVICES = {
  phone: { width: 0.125, distance: 0.3, min: 0.2, max: 0.6, step: 0.05 },
  monitor: { width: 0.598, distance: 0.7, min: 0.5, max: 1.2, step: 0.05 },
  tv: { width: 1.218, distance: 3, min: 1.5, max: 5, step: 0.25 },
}
export const SCALE = { min: 75, max: 220, step: 5 }
export const COMFORTABLE = 20

const CAPITAL = 0.7 // a capital letter is about 70% of the font size
const LIMITS = { easy: COMFORTABLE, fine: 14, hard: 9 }

// how tall the smallest capital letter is to the eye, in arcminutes (1/60 of a degree)
export function letterSize(device, distance, scale) {
  const height = ((SMALLEST_TEXT * CAPITAL) / 1920) * DEVICES[device].width * (scale / 100)
  return (Math.atan(height / distance) * 180 * 60) / Math.PI
}

export function verdict(arcminutes) {
  return Object.keys(LIMITS).find((name) => arcminutes >= LIMITS[name]) ?? 'unreadable'
}

export function suggestedScale(device, distance) {
  const exact = (COMFORTABLE / letterSize(device, distance, 100)) * 100
  const rounded = Math.ceil(exact / SCALE.step) * SCALE.step
  return Math.min(Math.max(rounded, SCALE.min), SCALE.max)
}
