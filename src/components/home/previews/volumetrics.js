import { makeCanvas } from './canvas.js'

// an alley from the side: a lamp shines through posts, and every pixel asks if the light reaches it
const W = 240
const H = 150
const LAMP = [26, 46]
const AIM = 0.24
const SPREAD = 0.34
const GROUND = 126
const POSTS = [
  { x: 84, width: 7, top: 50, bottom: 57 },
  { x: 124, width: 7, top: 68, bottom: 78 },
]
const BODY = [
  [193, 74, 6],
  [191, 88, 9],
  [192, 102, 7],
  [188, 114, 4],
  [196, 114, 4],
]
const HAZE = [28, 40, 64]

function solid(x, y) {
  if (y > GROUND) return true
  if (
    POSTS.some((post) => Math.abs(x - post.x) < post.width / 2 && y > post.top && y < post.bottom)
  )
    return true
  return BODY.some(([cx, cy, r]) => (x - cx) ** 2 + ((y - cy) / 1.35) ** 2 < r * r)
}

function lampAt(x, y) {
  const [dx, dy] = [x - LAMP[0], y - LAMP[1]]
  const far = Math.hypot(dx, dy)
  const off = Math.abs(Math.atan2(dy, dx) - AIM) / SPREAD
  if (off >= 1 || dx <= 0) return 0
  for (let d = 2; d < far - 2; d += 1.5) {
    if (solid(LAMP[0] + (dx / far) * d, LAMP[1] + (dy / far) * d)) return 0
  }
  return Math.min(1, (1 - off) * 2.5) * Math.min(1, 46 / far)
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(W, H)
  const cell = level === 2 ? 8 : 1
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ground = y > GROUND
      const object = solid(x, y)
      const lit = lampAt(x, ground ? GROUND : y)
      const base = ground
        ? [30, 32, 40]
        : object
          ? [15, 18, 26]
          : [16 + y / 12, 23 + y / 9, 42 + y / 6]
      // surfaces catch the light at every level, only the air between them changes
      const surface = object ? lit * (ground ? 0.55 : 0.8) : 0
      const haze = level ? 0.35 : 0
      const air =
        level > 1 && !object
          ? lampAt((Math.floor(x / cell) + 0.5) * cell, (Math.floor(y / cell) + 0.5) * cell)
          : 0
      const at = (y * W + x) * 4
      for (let k = 0; k < 3; k++) {
        const color = base[k] * (1 - haze) + HAZE[k] * haze
        image.data[at + k] = color + [150, 105, 255][k] * (surface + air * 0.7)
      }
      image.data[at + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  ctx.fillStyle = '#d08a2e'
  ctx.fillRect(LAMP[0] - 14, LAMP[1] - 5, 13, 7)
  ctx.fillStyle = '#e6dcff'
  ctx.fillRect(LAMP[0] - 1, LAMP[1] - 5, 3, 8)
  if (level) {
    const glow = ctx.createRadialGradient(182, 60, 0, 182, 60, level > 1 ? 22 : 5)
    glow.addColorStop(0, 'rgba(110, 255, 170, 0.8)')
    glow.addColorStop(1, 'rgba(110, 255, 170, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(150, 30, 64, 60)
  }
  ctx.fillStyle = '#a8ffcf'
  ctx.beginPath()
  ctx.arc(182, 60, 2.5, 0, Math.PI * 2)
  ctx.fill()
  cache.set(level, canvas)
  return canvas
}

export function drawVolumetrics(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
