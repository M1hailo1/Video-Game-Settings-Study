import { makeCanvas } from './canvas.js'

// a tiny room seen from the front: sun through the roof on a red wall, lit by real bounced rays
const W = 120
const H = 76
const FINE = 4 // edges and direct light are drawn sharper than the bounced light
const DEPTH = 1.5
const RED = [0.85, 0.16, 0.1]
const GREEN = [0.12, 0.42, 0.33]
const WHITE = [0.82, 0.8, 0.76]
const BOX = { from: [0.3, -0.82, 0.6], to: [0.85, -0.22, 1.1] }
const SUN = [0.72, 0.68, 0.12]
const SUN_LIGHT = [5, 4.3, 3.3]
const AMBIENT = [0.13, 0.13, 0.135]
const SIZE = [1.3, 0.82]

const inHole = (x, z) => Math.abs(x) < 0.42 && z > 0.35 && z < 1.05

// the room is 2.6 × 1.64 × 1.5, with the hole in the ceiling
function hit(o, d) {
  let near = 1e9
  let normal = null
  let color = WHITE
  const plane = (axis, at, paint) => {
    const t = (at - o[axis]) / d[axis]
    if (t < 1e-4 || t >= near) return
    near = t
    normal = [0, 0, 0]
    normal[axis] = -Math.sign(d[axis])
    color = paint
  }
  if (d[0]) plane(0, Math.sign(d[0]) * SIZE[0], d[0] < 0 ? RED : GREEN)
  if (d[1]) plane(1, Math.sign(d[1]) * SIZE[1], WHITE)
  if (d[2]) plane(2, d[2] > 0 ? DEPTH : 0, WHITE)
  let enter = -1e9
  let leave = 1e9
  let side = 0
  for (let i = 0; i < 3; i++) {
    const a = (BOX.from[i] - o[i]) / d[i]
    const b = (BOX.to[i] - o[i]) / d[i]
    if (Math.min(a, b) > enter) [enter, side] = [Math.min(a, b), i]
    leave = Math.min(leave, Math.max(a, b))
  }
  if (enter > 1e-4 && enter < leave && enter < near) {
    near = enter
    normal = [0, 0, 0]
    normal[side] = -Math.sign(d[side])
    color = WHITE
  }
  const at = o.map((value, i) => value + d[i] * near)
  const sky = normal[1] === -1 && at[1] > SIZE[1] - 1e-3 && inHole(at[0], at[2])
  return { at, normal, color, sky }
}

function sunAt({ at, normal }) {
  const facing = normal[0] * SUN[0] + normal[1] * SUN[1] + normal[2] * SUN[2]
  if (facing <= 0) return 0
  const start = at.map((value, i) => value + normal[i] * 1e-3)
  return hit(start, SUN).sky ? facing : 0
}

let numbers = 7
const random = () => {
  numbers = (numbers * 16807) % 2147483647
  return numbers / 2147483647
}

function bounced(spot, count) {
  const sum = [0, 0, 0]
  const start = spot.at.map((value, i) => value + spot.normal[i] * 1e-3)
  for (let i = 0; i < count; i++) {
    const z = 1 - (2 * (i + random())) / count
    const angle = random() * Math.PI * 2
    const flat = Math.sqrt(1 - z * z)
    const around = [Math.cos(angle) * flat, Math.sin(angle) * flat, z]
    const found = hit(
      start,
      around.map((value, k) => value + spot.normal[k] * 1.0001),
    )
    const sun = found.sky ? 0 : sunAt(found)
    for (let k = 0; k < 3; k++) {
      // later bounces are only estimated
      sum[k] += found.sky ? [1.2, 1.7, 2.4][k] : found.color[k] * (SUN_LIGHT[k] * sun + 0.12)
    }
  }
  return sum.map((value) => value / count)
}

const EYE = [0, 0.02, -1.75]
function look(width, height) {
  const spots = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = [((x + 0.5) / width - 0.5) * 1.46, (0.5 - (y + 0.5) / height) * 0.9, 1]
      const spot = hit(
        EYE.map((value, i) => value + d[i] * 1.76),
        d,
      )
      spots.push({ ...spot, sun: spot.sky ? 0 : sunAt(spot) })
    }
  }
  return spots
}

// a surface seen by each pixel, and its bounced light, are the same for every level
let room = null
function calculate() {
  numbers = 7
  room = look(W, H).map((spot) => ({ ...spot, light: spot.sky ? [0, 0, 0] : bounced(spot, 32) }))
  // averages neighbours on the same surface. A wide average is all that probes can see
  const smooth = (from, reach) =>
    room.map((spot, i) => {
      const sum = [0, 0, 0]
      let total = 0
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const [x, y] = [(i % W) + dx, Math.floor(i / W) + dy]
          if (x < 0 || y < 0 || x >= W || y >= H) continue
          const other = room[y * W + x]
          if (other.sky || other.normal.some((value, k) => value !== spot.normal[k])) continue
          from[y * W + x].forEach((value, k) => (sum[k] += value))
          total++
        }
      }
      return sum.map((value) => value / Math.max(1, total))
    })
  const fine = smooth(
    room.map((spot) => spot.light),
    3,
  )
  return { sharp: look(W * FINE, H * FINE), fine, coarse: smooth(fine, 11) }
}

// blends the nearest values, but only those from the same surface
function lightAt(values, spot, x, y) {
  const sum = [0, 0, 0]
  let total = 1e-6
  const [left, top] = [Math.floor(x), Math.floor(y)]
  for (let j = top - 2; j <= top + 3; j++) {
    for (let i = left - 2; i <= left + 3; i++) {
      if (i < 0 || j < 0 || i >= W || j >= H) continue
      const other = room[j * W + i]
      if (other.sky || other.normal.some((value, k) => value !== spot.normal[k])) continue
      const near = Math.max(0, 1 - Math.abs(x - i)) * Math.max(0, 1 - Math.abs(y - j)) + 1e-4
      values[j * W + i].forEach((value, k) => (sum[k] += value * near))
      total += near
    }
  }
  return sum.map((value) => value / total)
}

const cache = new Map()
let lights = null
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  lights ??= calculate()
  const canvas = makeCanvas(W * FINE, H * FINE)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(W * FINE, H * FINE)
  const values = [null, lights.fine, lights.coarse, lights.fine][level]
  lights.sharp.forEach((spot, i) => {
    const [x, y] = [i % (W * FINE), Math.floor(i / (W * FINE))]
    const light = values
      ? lightAt(values, spot, (x + 0.5) / FINE - 0.5, (y + 0.5) / FINE - 0.5)
      : AMBIENT
    for (let k = 0; k < 3; k++) {
      // baked light still shows a wall that has since been painted blue
      const color = level === 1 && spot.color === RED ? [0.12, 0.26, 0.75] : spot.color
      let value = spot.sky
        ? 3
        : color[k] * (SUN_LIGHT[k] * spot.sun + light[k] * (level ? 1.15 : 1))
      value *= 1.5
      value = (value * (2.51 * value + 0.03)) / (value * (2.43 * value + 0.59) + 0.14)
      image.data[i * 4 + k] = 255 * Math.min(1, value) ** (1 / 2.2)
    }
    image.data[i * 4 + 3] = 255
  })
  ctx.putImageData(image, 0, 0)
  cache.set(level, canvas)
  return canvas
}

export function drawGlobalIllumination(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
