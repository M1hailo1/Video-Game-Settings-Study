import { useEffect } from 'react'
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const UP = new Vector3(0, 1, 0)

export function place(geometry, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  return geometry.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...position),
      new Quaternion().setFromEuler(new Euler(...rotation)),
      new Vector3(...scale),
    ),
  )
}

// many small pieces of one material become a single mesh
export function join(pieces) {
  const flat = pieces.flat().map((piece) => {
    if (!piece.index) return piece
    const loose = piece.toNonIndexed()
    piece.dispose()
    return loose
  })
  const joined = mergeGeometries(flat)
  flat.forEach((piece) => piece.dispose())
  return joined
}

export const box = (size, position, rotation) => place(new BoxGeometry(...size), position, rotation)

export const ball = (radius, position, scale, rotation) =>
  place(new SphereGeometry(radius, 20, 14), position, rotation, scale)

// a limb between two points, thicker at one end
export function bone(from, to, start, end = start) {
  const [a, b] = [new Vector3(...from), new Vector3(...to)]
  const direction = b.clone().sub(a)
  const tube = new CylinderGeometry(end, start, direction.length(), 14, 1, true)
  tube.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction.clone().normalize()))
  tube.translate(...a.add(b).multiplyScalar(0.5).toArray())
  return [tube, ball(start, from), ball(end, to)]
}

// the color is stored in the geometry, so everything that stands still can be one mesh
export function paint(color, ...pieces) {
  const joined = join(pieces)
  const { r, g, b } = new Color(color)
  const colors = new Float32Array(joined.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
  joined.setAttribute('color', new BufferAttribute(colors, 3))
  return joined
}

export function rod(from, to, radius = 0.012, sides = 5) {
  const [a, b] = [new Vector3(...from), new Vector3(...to)]
  const direction = b.clone().sub(a)
  const tube = new CylinderGeometry(radius, radius, direction.length(), sides, 1)
  tube.applyQuaternion(new Quaternion().setFromUnitVectors(UP, direction.normalize()))
  return tube.translate(...a.add(b).multiplyScalar(0.5).toArray())
}

export function useDispose(items) {
  useEffect(() => () => Object.values(items).forEach((item) => item.dispose()), [items])
}
