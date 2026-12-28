import { BufferAttribute, Color, PlaneGeometry } from 'three'
import { createRandom } from '../demos/difficulty/fight.js'
import { layered, smooth } from '../demos/draw-distance/valley.js'

export const TRACK = { z: -47, y: 8 }
// where the sun goes down; the mountains leave a gap there
export const SUN_ANGLE = -0.42
const SIZE = 420
const LAKE = { z: -30, width: 36, depth: 27 }

const gauss = (x) => Math.exp(-x * x)

// metres from the water's edge, negative in the lake
const toShore = (x, z) => (Math.hypot(x / LAKE.width, (z - LAKE.z) / LAKE.depth) - 1) * 28

export function heightAt(x, z) {
  const shore = toShore(x, z)
  if (shore < 0) return Math.max(-3.2, shore * 0.35)
  const clearing = smooth(16, 34, Math.hypot(x * 0.8, z - 8))
  const angle = Math.atan2(x - 4, 10 - z)
  const gap = smooth(0.08, 0.4, Math.abs(angle - SUN_ANGLE))
  const bumps = layered(x / 9, z / 9, 2) * 0.35
  const hills = smooth(8, 60, shore) * clearing * (5 + 26 * layered(x / 55 + 7, z / 55, 3))
  const far = Math.hypot(x, z)
  const mountains = smooth(75, 185, far) * (30 + 75 * layered(x / 80 + 3, z / 80 + 9, 4))
  // the train disappears into these two
  const tunnels = 20 * smooth(43, 56, Math.abs(x)) * gauss((z - TRACK.z) / 17)
  return (
    smooth(0, 3, shore) * 0.45 +
    bumps * smooth(0, 4, shore) +
    hills * (0.35 + 0.65 * gap) +
    mountains * (0.12 + 0.88 * gap) +
    tunnels
  )
}

const TONES = Object.fromEntries(
  Object.entries({
    grass: '#6d7f3c',
    dry: '#93894a',
    forest: '#33472b',
    rock: '#7b756c',
    snow: '#e9eef4',
    mud: '#5d4d38',
    path: '#8d7654',
  }).map(([name, hex]) => [name, new Color(hex)]),
)

// from the cabin past the fire to the dock
const onPath = (x, z) =>
  smooth(1.5, 0.6, Math.abs(z - 2.2 - Math.sin(x * 0.35) * 0.5)) *
  smooth(-9, -7, x) *
  smooth(3, 1.8, x)

export function createGround() {
  const segments = 280
  const geometry = new PlaneGeometry(1, 1, segments, segments).rotateX(-Math.PI / 2)
  const { position, uv } = geometry.attributes
  const colors = new Float32Array(position.count * 3)
  const tone = new Color()
  // more triangles near the middle, where the camera is
  const spread = (t) => Math.sign(t) * (Math.abs(t) * 0.3 + (Math.abs(t) * 2) ** 2.4 * 0.35) * SIZE
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [spread(position.getX(i)), spread(position.getZ(i))]
    const y = heightAt(x, z)
    position.setXYZ(i, x, y, z)
    uv.setXY(i, x / 5, z / 5)
    const patch = layered(x / 14, z / 14, 3)
    const slope = Math.hypot(heightAt(x + 1, z) - y, heightAt(x, z + 1) - y)
    tone
      .copy(TONES.grass)
      .lerp(TONES.dry, smooth(0.4, 0.75, patch))
      .lerp(TONES.forest, smooth(10, 26, toShore(x, z)) * 0.8)
      .lerp(TONES.path, onPath(x, z) * 0.9)
      .lerp(TONES.path, smooth(2.6, 1.4, Math.hypot(x - 4, z - 5)) * 0.9)
      .lerp(TONES.mud, smooth(2.4, 0.6, toShore(x, z)))
      .lerp(TONES.rock, Math.max(smooth(0.8, 1.3, slope), smooth(45, 70, y + patch * 14)))
      .lerp(TONES.snow, smooth(66, 82, y + patch * 18) * smooth(2.2, 1.2, slope))
      .toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

const nearCabin = (x, z) => Math.hypot(x + 10, z - 3) < 7.5

// { x, y, z, size, turn } of every tree, always the same forest
export function plantTrees() {
  const random = createRandom(83)
  const trees = []
  for (let tries = 0; tries < 9000 && trees.length < 2600; tries++) {
    const reach = 20 + random() ** 1.5 * 150
    const angle = random() * Math.PI * 2
    const [x, z] = [Math.cos(angle) * reach, Math.sin(angle) * reach - 14]
    const shore = toShore(x, z)
    if (shore < 2.5 || nearCabin(x, z)) continue
    if (Math.hypot(x * 0.85, z - 9) < 17) continue
    if (Math.abs(z - TRACK.z) < 6 && Math.abs(x) < 56) continue
    const y = heightAt(x, z)
    if (y > 58 || layered(x / 26, z / 26, 2) < 0.34) continue
    trees.push({ x, y: y - 0.2, z, size: 0.55 + random() * 0.55, turn: random() * 6 })
  }
  return trees
}

export function plantGrass() {
  const random = createRandom(52)
  const tufts = []
  while (tufts.length < 26000) {
    const reach = Math.sqrt(random()) * 34
    const angle = random() * Math.PI * 2
    const [x, z] = [Math.cos(angle) * reach, Math.sin(angle) * reach + 8]
    if (toShore(x, z) < 1.2 || onPath(x, z) > 0.2 || Math.hypot(x - 4, z - 5) < 1.9) {
      random()
      continue
    }
    if (Math.abs(x + 10.3) < 3.4 && Math.abs(z - 3) < 3) continue
    tufts.push({ x, y: heightAt(x, z) - 0.03, z, size: 0.5 + random() * 0.8, turn: random() * 6 })
  }
  return tufts
}
