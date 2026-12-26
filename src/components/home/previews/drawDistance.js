import { makeCanvas } from './canvas.js'
import { createRandom } from '../../../demos/difficulty/fight.js'

// rows of hills with trees. A lower level draws fewer rows, and simpler trees sooner
const W = 480
const H = 300
const ROWS = 9
const DRAWN = [3, 5, 7, 9]
const FINE = [1, 2, 3, 5] // rows with the finest trees, the next ones are plain triangles

function hill(row, x) {
  const near = row / (ROWS - 1)
  return 122 + near ** 1.6 * 150 + Math.sin(x / (46 + row * 14) + row * 2.3) * (7 + near * 13)
}

function tree(ctx, x, y, size, kind, shade) {
  const tiers = [1, 1, 5][kind]
  if (kind === 2) {
    ctx.fillStyle = '#4b3526'
    ctx.fillRect(x - size * 0.04, y - size * 0.2, size * 0.08, size * 0.22)
  }
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers
    const wide = size * 0.3 * (1 - t * 0.75)
    const bottom = y - size * (0.12 + t * 0.72)
    ctx.fillStyle = `hsl(${118 - shade * 25}, 30%, ${17 + shade * 8 + t * 9}%)`
    ctx.beginPath()
    ctx.moveTo(x, bottom - (size * 0.88) / (kind === 2 ? 2.6 : 1))
    ctx.lineTo(x + wide, bottom)
    if (kind === 2) ctx.quadraticCurveTo(x, bottom + size * 0.07, x - wide, bottom)
    else ctx.lineTo(x - wide, bottom)
    ctx.fill()
  }
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 170)
  sky.addColorStop(0, '#5d8fc4')
  sky.addColorStop(1, '#dbe5e6')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#93a9b8'
  ctx.beginPath()
  ctx.moveTo(0, 130)
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 78 + Math.abs(Math.sin(x * 0.031)) * 42)
  ctx.lineTo(W, 150)
  ctx.lineTo(0, 150)
  ctx.fill()

  for (let row = 0; row < ROWS; row++) {
    const random = createRandom(row + 5)
    const near = row / (ROWS - 1)
    ctx.fillStyle = `hsl(${88 - near * 8}, ${22 + near * 14}%, ${61 - near * 21}%)`
    ctx.beginPath()
    ctx.moveTo(0, H)
    for (let x = 0; x <= W; x += 6) ctx.lineTo(x, hill(row, x))
    ctx.lineTo(W, H)
    ctx.fill()
    const fromFront = ROWS - 1 - row
    const size = 12 + near ** 1.5 * 74
    const kind = fromFront < FINE[level] ? 2 : 1
    for (let x = random() * size * 0.4; x < W; x += size * (0.36 + random() * 0.7)) {
      const [skip, shade] = [random(), random()]
      if (skip < 0.25 || fromFront >= DRAWN[level]) continue
      tree(ctx, x, hill(row, x) + 2, size * (0.8 + shade * 0.4), kind, shade)
    }
  }
  cache.set(level, canvas)
  return canvas
}

export function drawDrawDistance(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
