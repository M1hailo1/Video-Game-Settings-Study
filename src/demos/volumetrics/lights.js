import { DirectionalLight, Group, PointLight, SpotLight } from 'three'
import { LAMP } from './night.js'

export const LAMP_COLORS = { uv: '#6a3cff', plain: '#ffe0b4' }
export const GAP = { from: -4, to: -9 } // the space between two houses where the moon gets in
export const CAR = { position: [2.35, 0, -14], turn: -0.12 }
export const POSTS = [-2.75, 2.75]

function spot({ color, power, angle, penumbra, from, to, shadow }) {
  const light = new SpotLight(color, power, 0, angle, penumbra, 2)
  light.position.set(...from)
  light.target.position.set(...to)
  if (shadow) {
    light.castShadow = true
    light.shadow.mapSize.set(1024, 1024)
    light.shadow.camera.near = 0.25
    light.shadow.camera.far = 40
    light.shadow.bias = -0.0006
    light.shadow.normalBias = 0.02
  }
  return light
}

export function createLights() {
  const moon = new DirectionalLight('#9db9f2', 1.5)
  moon.position.set(18, 17, -15)
  moon.target.position.set(0, 0, -8)
  moon.castShadow = true
  moon.shadow.mapSize.set(2048, 2048)
  moon.shadow.bias = -0.0005
  moon.shadow.normalBias = 0.04
  Object.assign(moon.shadow.camera, {
    left: -20,
    right: 20,
    top: 16,
    bottom: -16,
    near: 1,
    far: 60,
  })

  const lamp = spot({
    color: LAMP_COLORS.uv,
    power: 260,
    angle: LAMP.angle,
    penumbra: 0.45,
    from: LAMP.position,
    to: [0, 1, -8],
    shadow: true,
  })
  const headlights = [-0.62, 0.62].map((side) =>
    spot({
      color: '#ffd9a0',
      power: 38,
      angle: 0.3,
      penumbra: 0.6,
      from: [CAR.position[0] + side, 0.72, CAR.position[2] + 2.25],
      to: [CAR.position[0] + side - 1.6, 0.75, CAR.position[2] + 12],
      shadow: true,
    }),
  )
  const posts = POSTS.map((x) =>
    spot({
      color: '#7b48ff',
      power: 26,
      angle: 0.62,
      penumbra: 0.6,
      from: [x, 3.05, -0.75],
      to: [x * 0.9, 0, -1.1],
    }),
  )
  const lure = new PointLight('#4dffa0', 1.6, 0, 2)

  const group = new Group()
  for (const light of [moon, lamp, ...headlights, ...posts]) group.add(light, light.target)
  group.add(lure)
  return { group, moon, lamp, headlights, posts, lure }
}

export function moveLure({ lure }, [x, y, z], intensity) {
  lure.position.set(x, y, z)
  lure.intensity = intensity
}

export function disposeLights({ moon, lamp, headlights }) {
  for (const light of [moon, lamp, ...headlights]) light.dispose()
}
