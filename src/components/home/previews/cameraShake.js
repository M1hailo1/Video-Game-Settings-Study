import { makeCanvas } from './canvas.js'
import { createRandom } from '../../../demos/difficulty/fight.js'

// a mine tunnel seen through a camera that shakes more on every level
const W = 480
const H = 300
const MARGIN = 60
const FRAMES = 7
const SHAKES = [
  [[0, 0, 0]],
  [
    [0, 0, 0.018],
    [5, 3, 0.03],
  ],
  [
    [-8, 6, 0.05],
    [6, -5, 0.075],
    [18, 9, 0.1],
  ],
]

function arch(ctx, x, y, wide, high) {
  ctx.beginPath()
  ctx.moveTo(x - wide, y + high * 0.55)
  ctx.lineTo(x - wide * 0.94, y - high * 0.2)
  ctx.quadraticCurveTo(x - wide * 0.8, y - high * 0.62, x, y - high * 0.66)
  ctx.quadraticCurveTo(x + wide * 0.8, y - high * 0.62, x + wide * 0.94, y - high * 0.2)
  ctx.lineTo(x + wide, y + high * 0.55)
}

const depth = (i) => 1 / (0.62 + i * 0.52)
const middle = (scale) => [W / 2 + 70 * (1 - scale) ** 2, 142 + 6 * scale]

function tunnel() {
  const canvas = makeCanvas(W + MARGIN * 2, H + MARGIN * 2)
  const ctx = canvas.getContext('2d')
  ctx.translate(MARGIN, MARGIN)
  ctx.fillStyle = '#2b221c'
  ctx.fillRect(-MARGIN, -MARGIN, W + MARGIN * 2, H + MARGIN * 2)
  const random = createRandom(9)
  for (let i = 0; i <= FRAMES; i++) {
    const scale = depth(i)
    const [x, y] = middle(scale)
    const light = 1 - i / (FRAMES + 1)
    ctx.fillStyle = `hsl(26, 20%, ${7 + light * 17}%)`
    arch(ctx, x, y, 215 * scale, 235 * scale)
    ctx.fill()
    for (let k = 0; k < 26; k++) {
      const angle = Math.PI * (1 + random())
      const reach = (0.86 + random() * 0.12) * scale
      ctx.fillStyle = `hsla(28, 18%, ${14 + random() * 26 * light}%, 0.6)`
      ctx.beginPath()
      ctx.arc(
        x + Math.cos(angle) * 205 * reach,
        y + Math.sin(angle) * 140 * reach,
        (4 + random() * 12) * scale,
        0,
        7,
      )
      ctx.fill()
    }
  }
  const [near, far] = [depth(0), depth(FRAMES)]
  const [[nx, ny], [fx, fy]] = [middle(near), middle(far)]
  for (let i = 0; i < 26; i++) {
    const scale = 1 / (0.55 + i * 0.16)
    const [x, y] = middle(scale)
    ctx.fillStyle = `hsl(27, 30%, ${27 - i * 0.7}%)`
    ctx.fillRect(x - 95 * scale, y + 128 * scale, 150 * scale, 9 * scale)
  }
  ctx.lineCap = 'round'
  for (const side of [-75, 35]) {
    ctx.strokeStyle = '#a3968a'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(nx + side * near, ny + 126 * near)
    ctx.quadraticCurveTo(W / 2 + side * 0.5, 210, fx + side * far, fy + 126 * far)
    ctx.stroke()
  }
  for (let i = FRAMES - 1; i >= 0; i--) {
    const scale = depth(i)
    const [x, y] = middle(scale)
    ctx.strokeStyle = `hsl(28, 38%, ${15 + (1 - i / FRAMES) * 20}%)`
    ctx.lineWidth = 24 * scale
    ctx.beginPath()
    ctx.moveTo(x - 180 * scale, y + 126 * scale)
    ctx.lineTo(x - 172 * scale, y - 108 * scale)
    ctx.lineTo(x + 172 * scale, y - 108 * scale)
    ctx.lineTo(x + 180 * scale, y + 126 * scale)
    ctx.stroke()
    if (i % 2) continue
    const [lx, ly] = [x + (i % 4 ? 90 : -90) * scale, y - 62 * scale]
    const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 120 * scale)
    glow.addColorStop(0, 'rgba(255, 178, 84, 0.75)')
    glow.addColorStop(1, 'rgba(255, 150, 60, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(lx - 130 * scale, ly - 130 * scale, 260 * scale, 260 * scale)
    ctx.fillStyle = '#ffe2a6'
    ctx.beginPath()
    ctx.ellipse(lx, ly, 9 * scale, 14 * scale, 0, 0, 7)
    ctx.fill()
  }
  return canvas
}

let mine = null
const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  mine ??= tunnel()
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  SHAKES[level].forEach(([x, y, turn], i) => {
    ctx.save()
    ctx.globalAlpha = 1 / (i + 1)
    ctx.translate(W / 2 + x, H / 2 + y)
    ctx.rotate(turn)
    ctx.drawImage(mine, -W / 2 - MARGIN, -H / 2 - MARGIN)
    ctx.restore()
  })
  cache.set(level, canvas)
  return canvas
}

export function drawCameraShake(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
