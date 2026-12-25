import { makeCanvas } from './canvas.js'

const W = 176
const H = 110
const RADIUS = 0.55
const EYE = [0, 1.75, 4.6]
const PITCH = -0.27
const ZOOM = 2.8
// samples per pixel, and whether the noise is blurred away
const LEVELS = [null, [7, false], [16, true], [36, true]]
// centre, half size, colour
const BOXES = [
  [
    [-0.95, 0.42, -0.35],
    [0.5, 0.42, 0.42],
    [196, 156, 108],
  ],
  [
    [-0.85, 1.12, -0.4],
    [0.34, 0.28, 0.32],
    [208, 170, 122],
  ],
  [
    [0.2, 0.24, 0.1],
    [0.42, 0.24, 0.32],
    [142, 160, 137],
  ],
  [
    [0.2, 0.55, 0.08],
    [0.3, 0.07, 0.24],
    [150, 84, 70],
  ],
  [
    [1.25, 0.62, -0.5],
    [0.36, 0.62, 0.36],
    [134, 108, 84],
  ],
]
const FLOOR = [178, 146, 112]
const WALL = [214, 200, 178]

function hit(direction) {
  let best = {
    t: direction[1] < 0 ? -EYE[1] / direction[1] : 1e3,
    normal: 1,
    sign: 1,
    color: FLOOR,
  }
  const wall = (-1.1 - EYE[2]) / direction[2]
  if (wall > 0 && wall < best.t) best = { t: wall, normal: 2, sign: 1, color: WALL }
  for (const [center, half, color] of BOXES) {
    let near = -1e3
    let far = 1e3
    let axis = 0
    for (let k = 0; k < 3; k++) {
      const middle = (center[k] - EYE[k]) / direction[k]
      const width = Math.abs(half[k] / direction[k])
      if (middle - width > near) {
        near = middle - width
        axis = k
      }
      far = Math.min(far, middle + width)
    }
    if (near < far && near > 0 && near < best.t) {
      best = { t: near, normal: axis, sign: -Math.sign(direction[axis]), color }
    }
  }
  return best
}

let scene
function traceScene() {
  if (scene) return scene
  const [sin, cos] = [Math.sin(PITCH), Math.cos(PITCH)]
  scene = Array.from({ length: W * H }, (_, i) => {
    const x = (((i % W) + 0.5) / W - 0.5) * (W / H) * (2 / ZOOM) || 1e-6
    const y = (0.5 - (Math.floor(i / W) + 0.5) / H) * (2 / ZOOM)
    const direction = [x, y * cos + sin, y * sin - cos]
    const { t, normal, sign, color } = hit(direction)
    return { depth: t, normal, sign, color, point: direction.map((d, k) => EYE[k] + d * t) }
  })
  return scene
}

// points in a half sphere above the surface, tested against the depth of the picture
function occlusion([count, blur]) {
  const pixels = traceScene()
  const [sin, cos] = [Math.sin(PITCH), Math.cos(PITCH)]
  const raw = pixels.map(({ point, normal, sign }, i) => {
    const x = i % W
    const y = Math.floor(i / W)
    const turn = (((x + y) & 3) * 4 + (x & 3) + 0.5) / 16
    let hidden = 0
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count
      const angle = k * 2.4 + turn * Math.PI * 2
      const up = Math.sqrt(1 - ((k * 0.618 + turn) % 1) * 0.97)
      const flat = Math.sqrt(1 - up * up)
      const reach = RADIUS * (0.08 + 0.92 * t)
      const sample = [...point]
      sample[normal] += sign * up * reach
      sample[(normal + 1) % 3] += Math.cos(angle) * flat * reach
      sample[(normal + 2) % 3] += Math.sin(angle) * flat * reach
      const dy = sample[1] - EYE[1]
      const dz = sample[2] - EYE[2]
      const depth = dy * sin - dz * cos
      const height = dy * cos + dz * sin
      const px = Math.floor(((((sample[0] - EYE[0]) / depth) * ZOOM * H) / W / 2 + 0.5) * W)
      const py = Math.floor((0.5 - ((height / depth) * ZOOM) / 2) * H)
      const seen = pixels[py * W + px]
      if (px < 0 || px >= W || !seen) continue
      if (depth > seen.depth + 0.02 && depth - seen.depth < RADIUS) hidden++
    }
    return 1 - hidden / count
  })
  if (!blur) return raw
  return raw.map((_, i) => {
    let sum = 0
    let total = 0
    for (let y = -2; y < 2; y++) {
      for (let x = -2; x < 2; x++) {
        const j = i + y * W + x
        const other = pixels[j]
        if (!other || Math.abs((i % W) + x - (j % W)) > 0) continue
        if (other.normal !== pixels[i].normal || Math.abs(other.depth - pixels[i].depth) > 0.12)
          continue
        sum += raw[j]
        total++
      }
    }
    return sum / total
  })
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const pixels = traceScene()
  const light = LEVELS[level] ? occlusion(LEVELS[level]) : null
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(W, H)
  pixels.forEach(({ color, normal }, i) => {
    // soft light only, so without occlusion nothing touches the floor
    const shade = [0.88, 1, 0.94][normal] * (light ? light[i] ** 1.5 : 1)
    color.forEach((value, k) => (image.data[i * 4 + k] = value * shade))
    image.data[i * 4 + 3] = 255
  })
  ctx.putImageData(image, 0, 0)
  cache.set(level, canvas)
  return canvas
}

// a real, tiny screen-space occlusion pass: few noisy samples first, more and smoother after
export function drawAmbientOcclusion(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
