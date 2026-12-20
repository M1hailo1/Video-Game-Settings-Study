import { Vector3 } from 'three'

export const SUN_DISTANCE = 190
export const SUN_RADIUS = 3.6
const SWAY_SECONDS = 26

// the sun slides sideways behind the pines, so the flare can be seen moving and disappearing.
// Based on real time, so both halves of the comparison agree
export function sunPosition(moving) {
  const phase = moving ? (performance.now() / 1000 / SWAY_SECONDS) * Math.PI * 2 : 0
  return new Vector3(16 + 35 * Math.sin(phase), 31, -SUN_DISTANCE)
}

export const CAR = { position: [-2.1, 0, -5.5], turn: 0.16 }
const forward = new Vector3(Math.sin(CAR.turn), 0, Math.cos(CAR.turn))
const side = new Vector3(Math.cos(CAR.turn), 0, -Math.sin(CAR.turn))

function headlight(x) {
  return {
    position: new Vector3(...CAR.position)
      .addScaledVector(side, x)
      .addScaledVector(forward, 2.18)
      .setY(0.72),
    forward,
    radius: 0.11,
    scale: 0.45,
    tint: [0.75, 0.85, 1],
  }
}

// the lights marked by hand as flare sources, which is what the sprite method needs
export function flareLights(moving) {
  return [
    { position: sunPosition(moving), radius: SUN_RADIUS, scale: 1, tint: [1, 0.82, 0.6] },
    headlight(-0.66),
    headlight(0.66),
  ]
}
