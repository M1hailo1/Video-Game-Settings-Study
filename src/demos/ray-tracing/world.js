// one description of the room, used both for the triangles and for the rays
export const ROOM = { x: 4, y: 4, z: 3.5 }
export const LIGHTS = { small: [0.2, 0.15], large: [1.1, 0.8] }
// total light stays the same, so a bigger lamp has a dimmer surface
export const LIGHT_POWER = 30

const CHECKER = 1
const POSTER = 2

export const OBJECTS = [
  { shape: 'sphere', at: [-1.7, 0.8, -0.5], radius: 0.8, color: '#f2f3f5', metal: true },
  {
    shape: 'sphere',
    at: [-0.5, 0.45, 1.7],
    radius: 0.45,
    color: '#f0b850',
    metal: true,
    roughness: 0.45,
  },
  { shape: 'sphere', at: [0, 0.3, 0], radius: 0.3, color: '#ffd23c', moving: true },
  { shape: 'box', at: [1.6, 1.15, -0.9], half: [0.5, 1.15, 0.5], turn: 0.3, color: '#e6e2da' },
  { shape: 'box', at: [1.1, 0.4, 1.3], half: [0.4, 0.4, 0.4], turn: -0.45, color: '#4a64c8' },
  { shape: 'sphere', at: [1.1, 1.1, 1.3], radius: 0.3, color: '#58b368' },
  {
    shape: 'box',
    at: [-0.9, 2.1, -3.42],
    half: [1.35, 0.95, 0.06],
    color: '#e8eef0',
    metal: true,
  },
  { shape: 'box', at: [-0.9, 2.1, -3.46], half: [1.45, 1.05, 0.05], color: '#4b3526' },
]

// order: x-, x+, y-, y+, z-, z+; seen only from the inside, so the camera can look in from outside
export const WALLS = [
  { axis: 0, side: -1, color: '#d4492f' },
  { axis: 0, side: 1, color: '#2b9a8c' },
  { axis: 1, side: -1, color: '#b9b2a6', pattern: CHECKER, shine: 0.07 },
  { axis: 1, side: 1, color: '#dedbd4' },
  { axis: 2, side: -1, color: '#d6d1c6' },
  { axis: 2, side: 1, color: '#c9c4ba', pattern: POSTER },
]

export function ballAt(time) {
  const angle = time * 0.55 + 0.5
  return [
    3.25 * Math.cos(angle),
    0.3 + Math.abs(Math.sin(time * 2.4)) * 0.75,
    2.75 * Math.sin(angle),
  ]
}
