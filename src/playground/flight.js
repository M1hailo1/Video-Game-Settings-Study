import { CatmullRomCurve3, Vector3 } from 'three'

const LAP = 46 // seconds

const loop = (points) =>
  new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    true,
  )

// where the camera goes and what it looks at, at the same moments
const PATH = loop([
  [9, 3.2, 14],
  [0.9, 2.3, 8],
  [0.8, 2, -2],
  [-1, 2.6, -16],
  [-14, 5, -24],
  [-17, 6.5, -12],
  [-5, 8.5, 3],
  [3, 5.5, 13],
])
const LOOK = loop([
  [-1, 2.4, -6],
  [2, 1.6, 0],
  [-4, 3, -24],
  [-14, 6, -46],
  [8, 8, -46],
  [6, 2, -8],
  [3, 2, -9],
  [0, 2, -8],
])

const target = new Vector3()

// returns how far the thing it looks at is, for the focus
export function flyCamera(camera, time) {
  const t = (time / LAP) % 1
  PATH.getPoint(t, camera.position)
  LOOK.getPoint(t, target)
  camera.lookAt(target)
  return camera.position.distanceTo(target)
}
