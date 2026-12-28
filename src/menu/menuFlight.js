import { Vector3 } from 'three'

const SWAY = 0.09 // radians per second, one sway takes about 70 seconds
const target = new Vector3()
const pointer = { x: 0, y: 0 }
const lean = { x: 0, y: 0 }

// from -1 to 1 on both axes
export function pointAt(x, y) {
  pointer.x = x
  pointer.y = y
}

// a slow sway around one view, so the text on the left always has something calm behind it
export function menuFlight(camera, time) {
  lean.x += (pointer.x - lean.x) * 0.04
  lean.y += (pointer.y - lean.y) * 0.04
  const angle = time * SWAY
  camera.position.set(
    3.4 + Math.sin(angle) * 1.6 + lean.x * 0.35,
    3.3 + Math.sin(angle * 0.7) * 0.35 - lean.y * 0.2,
    14.5 + Math.cos(angle) * 1.2,
  )
  target.set(-4 + Math.sin(angle) * 0.8 + lean.x * 0.5, 2.7, -12)
  camera.lookAt(target)
  return camera.position.distanceTo(target)
}
