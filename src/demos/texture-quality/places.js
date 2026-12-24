import { Frustum, Matrix4, Sphere } from 'three'

// where each texture is used: x, y, z and radius. The bench and the wall are always in view
const PLACES = {
  map: [0, 0, 0.5, 2],
  ruler: [0.3, 0, 2.5, 1.7],
  book: [3.1, 0.3, -1.1, 1.1],
  blueprint: [-0.4, 3.1, -2.95, 1.8],
  toolbox: [-7.9, 0.9, -1.2, 1.5],
  tin: [-5.2, 0.8, 0.3, 0.7],
  crate: [7.9, 1.2, -1.3, 1.6],
  cloth: [6.6, 0, 1.6, 1.5],
  clock: [5.3, 3.4, -2.95, 0.9],
}

const frustum = new Frustum()
const matrix = new Matrix4()
const sphere = new Sphere()

export function isInView(id, camera) {
  if (!PLACES[id]) return true
  const [x, y, z, radius] = PLACES[id]
  matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(matrix)
  sphere.center.set(x, y, z)
  sphere.radius = radius
  return frustum.intersectsSphere(sphere)
}
