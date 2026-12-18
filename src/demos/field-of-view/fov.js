export const MIN_FOV = 60
export const MAX_FOV = 120
export const COMPARE_FOV = 60
export const WEAPON_FOV = 60
export const EYE = 1.65
export const RUN_SPEED = 5.5

// the hallway repeats every LOOP metres, so the run never ends
export const LOOP = 48
export const HALF_WIDTH = 3
export const HEIGHT = 3.2

// how far around the player targets count as nearby
export const NEARBY = 12

export const TARGETS = [
  { x: -2.1, z: -3 },
  { x: 2.2, z: -6 },
  { x: -2.2, z: -11 },
  { x: 2, z: -14.5 },
  { x: 2.2, z: -19 },
  { x: -2, z: -22 },
  { x: -2.2, z: -27 },
  { x: 2.1, z: -30 },
  { x: -2.1, z: -35 },
  { x: 2.2, z: -38.5 },
  { x: 2, z: -43 },
  { x: -2.2, z: -46 },
]

const radians = (degrees) => (degrees * Math.PI) / 180
const halfTan = (degrees) => Math.tan(radians(degrees) / 2)

export const verticalFov = (fov, aspect) => (2 * Math.atan(halfTan(fov) / aspect) * 180) / Math.PI

// size of something straight ahead compared with the same thing at 90°
export const sizeAhead = (fov) => 1 / halfTan(fov)

// how many times wider than tall a ball looks at the left and right edge
export const edgeStretch = (fov) => 1 / Math.cos(radians(fov) / 2)

// drawing the weapon this much bigger across the screen gives it its own field of view
export const weaponScale = (fov, weaponFov) => halfTan(fov) / halfTan(weaponFov)

// targets near the player, relative to them; yaw is positive to the left like in three.js
export function nearbyTargets(distance, yaw, fov) {
  const nearby = []
  for (const target of TARGETS) {
    // the copy of this target closest to the player, ahead or behind
    let ahead = (((-target.z - distance) % LOOP) + LOOP) % LOOP
    if (ahead > LOOP / 2) ahead -= LOOP
    if (Math.hypot(target.x, ahead) > NEARBY) continue
    const angle = Math.atan2(-target.x, ahead) - yaw
    const offset = Math.atan2(Math.sin(angle), Math.cos(angle))
    nearby.push({ x: target.x, ahead, visible: Math.abs(offset) < radians(fov) / 2 })
  }
  return nearby
}
