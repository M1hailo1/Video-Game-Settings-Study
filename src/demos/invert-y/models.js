import {
  CircleGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from 'three'
import { tint } from '../mouse-sensitivity/models.js'
import { ball, bone, join, place } from '../volumetrics/shapes.js'

// the plane looks toward -z, the pilot sits at EYE
export const EYE = [0, 0.98, 0.62]
export const STICK = [0, -0.14, 0.04]
export const HINGE = [0, 0.3, 4.05]
export const NOSE = [0, 0.08, -2.62]
export const WING = { y: 1.82, z: -1.15, width: 8.6, depth: 1.25 }

const RED = '#b3262b'
const CREAM = '#efe3c6'
const WOOD = '#8a5a34'
const METAL = '#8d949e'

const rod = (from, to, radius) => bone(from, to, radius)[0]
const ring = (radius, tube, position, rotation) =>
  place(new TorusGeometry(radius, tube, 10, 32), position, rotation)

function wing(width, depth, position) {
  const piece = place(
    new SphereGeometry(1, 28, 12),
    position,
    [0, 0, 0],
    [width / 2, 0.075, depth / 2],
  )
  // square the ends off, a wing is not an ellipse
  const { position: points } = piece.attributes
  for (let i = 0; i < points.count; i++) {
    const x = (points.getX(i) - position[0]) / (width / 2)
    const squared = Math.sign(x) * Math.abs(x) ** 0.45
    points.setX(i, position[0] + (squared * width) / 2)
  }
  piece.computeVertexNormals()
  return piece
}

export function planeGeometry() {
  const cowl = new LatheGeometry(
    [
      [0.2, 0.1],
      [0.46, 0],
      [0.56, 0.12],
      [0.58, 0.5],
      [0.57, 0.62],
    ].map(([r, y]) => new Vector2(r, y)),
    32,
  )
  const body = (start, end, from, to, y = 0) => {
    const tube = new CylinderGeometry(end, start, to - from, 24, 1, true)
    return place(tube, [0, y, (from + to) / 2], [Math.PI / 2, 0, 0])
  }
  // open above the pilot, from one shoulder over the belly to the other
  const tub = place(
    new CylinderGeometry(0.565, 0.565, 1.35, 24, 1, true, -Math.PI * 0.72, Math.PI * 1.44),
    [0, 0.05, 0.6],
    [Math.PI / 2, 0, 0],
  )
  const struts = [-1, 1].flatMap((side) => [
    rod([side * 2.9, 0, -1.4], [side * 2.9, WING.y, -1.45], 0.035),
    rod([side * 2.9, 0, -0.7], [side * 2.9, WING.y, -0.8], 0.035),
    rod([side * 0.42, 0.45, -1.5], [side * 0.72, WING.y, -1.5], 0.03),
    rod([side * 0.42, 0.45, -0.75], [side * 0.72, WING.y, -0.8], 0.03),
  ])
  const wires = [-1, 1].flatMap((side) => [
    rod([side * 0.7, WING.y, -1.45], [side * 2.9, 0.02, -1.4], 0.008),
    rod([side * 0.5, 0.05, -1.4], [side * 2.9, WING.y, -1.45], 0.008),
  ])
  const wheels = [-1, 1].flatMap((side) => [
    ...tint('#1d1d20', ring(0.3, 0.075, [side * 0.75, -1.1, -1.35], [0, Math.PI / 2, 0])),
    ...tint(
      CREAM,
      place(
        new CylinderGeometry(0.27, 0.27, 0.05, 24),
        [side * 0.75, -1.1, -1.35],
        [0, 0, Math.PI / 2],
      ),
    ),
    ...tint(
      WOOD,
      rod([side * 0.3, -0.35, -1.7], [side * 0.7, -1.1, -1.35], 0.03),
      rod([side * 0.3, -0.35, -0.9], [side * 0.7, -1.1, -1.35], 0.03),
    ),
  ])
  return join([
    ...tint(METAL, place(cowl, [0, 0.05, -2.55], [Math.PI / 2, 0, 0])),
    ...tint(RED, body(0.565, 0.57, -1.95, -0.05, 0.05), tub, body(0.565, 0.14, 1.25, 4.1, 0.1)),
    ...tint('#3b2417', ring(0.4, 0.04, [0, 0.5, 0.75], [Math.PI / 2, 0, 0])),
    ...tint(
      CREAM,
      wing(WING.width, WING.depth, [0, WING.y, WING.z]),
      wing(7.8, 1.15, [0, -0.1, -1.05]),
    ),
    ...tint(WOOD, struts),
    ...tint('#c9ccd2', wires),
    ...tint(METAL, rod([-0.75, -1.1, -1.35], [0.75, -1.1, -1.35], 0.03)),
    ...wheels,
    // tail
    ...tint(CREAM, wing(2.7, 0.75, [0, 0.3, 3.75])),
    ...tint(
      RED,
      place(new CircleGeometry(0.62, 28), [0, 0.75, 4], [0, Math.PI / 2, 0], [1, 1.1, 1]),
      place(new CircleGeometry(0.62, 28), [0.01, 0.75, 4], [0, -Math.PI / 2, 0], [1, 1.1, 1]),
    ),
  ])
}

export const elevatorGeometry = () => join(tint(RED, wing(2.7, 0.56, [0, 0, 0.26])))

export function cockpitGeometry() {
  const frame = [
    rod([-0.3, 0.6, -0.2], [-0.22, 0.86, -0.12], 0.012),
    rod([0.3, 0.6, -0.2], [0.22, 0.86, -0.12], 0.012),
    rod([-0.22, 0.86, -0.12], [0.22, 0.86, -0.12], 0.012),
  ]
  const panel = place(new CircleGeometry(0.55, 40), [0, 0.12, -0.08])
  return join([
    ...tint('#6b4023', panel),
    ...tint('#3b2417', place(new TorusGeometry(0.55, 0.025, 8, 40, Math.PI), [0, 0.12, -0.05])),
    ...tint(
      '#c8a04e',
      ring(0.105, 0.012, [-0.25, 0.4, -0.05], [0, 0, 0]),
      ring(0.105, 0.012, [0.25, 0.4, -0.05], [0, 0, 0]),
      ring(0.105, 0.012, [0, 0.5, -0.05], [0, 0, 0]),
    ),
    ...tint(METAL, frame),
  ])
}

// turns around its lower end
export function stickGeometry() {
  const leather = '#5b3620'
  const top = 0.78
  return join([
    ...tint(METAL, rod([0, 0, 0], [0, top - 0.14, 0], 0.016)),
    ...tint('#17171a', bone([0, top - 0.16, 0], [0, top + 0.02, 0], 0.026)),
    ...tint(RED, ball(0.016, [0, top + 0.05, 0.004])),
    ...tint(
      leather,
      bone([0.14, top - 0.2, 0.36], [0.05, top - 0.07, 0.07], 0.062, 0.043),
      ball(0.05, [0.036, top - 0.06, 0.03], [0.8, 1.2, 1]),
      ...[0, 1, 2, 3].flatMap((i) =>
        bone(
          [0.034, top - 0.015 - i * 0.029, -0.01],
          [-0.026, top - 0.02 - i * 0.029, -0.022],
          0.0155,
        ),
      ),
      ...[0, 1, 2, 3].flatMap((i) =>
        bone(
          [-0.026, top - 0.02 - i * 0.029, -0.022],
          [-0.03, top - 0.022 - i * 0.029, 0.016],
          0.0145,
        ),
      ),
      bone([0.03, top - 0.02, 0.04], [-0.016, top + 0.024, 0.026], 0.017),
    ),
    ...tint('#d8c39a', ring(0.056, 0.02, [0.105, top - 0.147, 0.245], [0.42, 0.3, 0])),
  ])
}

export function pilotGeometry() {
  const leather = '#5b3620'
  return join([
    ...tint(
      leather,
      ball(0.27, [0, 0.42, 0.72], [1, 0.95, 0.75]),
      ball(0.155, [0, 0.86, 0.7], [0.95, 1.08, 1]),
    ),
    ...tint('#d9a37c', ball(0.125, [0, 0.83, 0.64], [0.9, 1, 0.9])),
    ...tint(
      '#c8a04e',
      ring(0.045, 0.013, [-0.055, 0.88, 0.535]),
      ring(0.045, 0.013, [0.055, 0.88, 0.535]),
    ),
    ...tint(
      '#22303c',
      ball(0.042, [-0.055, 0.88, 0.545], [1, 1, 0.4]),
      ball(0.042, [0.055, 0.88, 0.545], [1, 1, 0.4]),
    ),
    ...tint('#f2efe6', ring(0.13, 0.05, [0, 0.67, 0.71], [Math.PI / 2, 0, 0])),
  ])
}

export const propellerGeometry = () =>
  join([
    ...tint(
      WOOD,
      place(new SphereGeometry(1, 16, 10), [0.62, 0, 0], [0.5, 0, 0], [0.6, 0.085, 0.022]),
      place(new SphereGeometry(1, 16, 10), [-0.62, 0, 0], [-0.5, 0, 0], [0.6, 0.085, 0.022]),
    ),
    ...tint(RED, ball(0.15, [0, 0, -0.02], [1, 1, 1.4])),
  ])

export const scarfGeometry = () => {
  const scarf = place(
    new CylinderGeometry(0.07, 0.04, 1.1, 8, 10),
    [0, 0, 0.55],
    [Math.PI / 2, 0, 0],
    [1, 0.3, 1],
  )
  return join(tint('#f2efe6', scarf))
}
