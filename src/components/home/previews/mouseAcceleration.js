import { makeCanvas } from './canvas.js'

// the dojo from above: the same slow and fast movement, three throws of each
const W = 480
const H = 300
const CENTER = [150, 176]
const REACH = 205
const TARGET = 60
const SLOW = '#6fb7ff'
const FAST = '#ff9a4d'
const RAD = Math.PI / 180
const THROWS = [
  [
    [SLOW, 57.5],
    [FAST, 59.5],
    [SLOW, 61],
    [FAST, 63],
  ],
  [
    [SLOW, 40],
    [SLOW, 44],
    [SLOW, 47.5],
    [FAST, 98],
    [FAST, 103],
    [FAST, 109],
  ],
]

const at = (turn, far) => [
  CENTER[0] + Math.sin(turn * RAD) * far,
  CENTER[1] - Math.cos(turn * RAD) * far,
]

function star(ctx, [x, y], size, color, turn) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn * RAD)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const far = i % 2 ? size * 0.36 : size
    ctx.lineTo(Math.sin(angle) * far, -Math.cos(angle) * far)
  }
  ctx.fill()
  ctx.fillStyle = '#1b130e'
  ctx.beginPath()
  ctx.arc(0, 0, size * 0.15, 0, 7)
  ctx.fill()
  ctx.restore()
}

function mouse(ctx, x, y, alpha) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#e8eaf0'
  ctx.beginPath()
  ctx.roundRect(x - 10, y - 17, 20, 34, 10)
  ctx.fill()
  ctx.fillStyle = '#3a4152'
  ctx.beginPath()
  ctx.roundRect(x - 2, y - 13, 4, 9, 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

// the same length for both, more lines behind the faster one
function hand(ctx, y, color, lines) {
  mouse(ctx, 40, y, 0.35)
  mouse(ctx, 112, y, 1)
  ctx.strokeStyle = color
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i < lines; i++) {
    const shift = (i - (lines - 1) / 2) * 9
    ctx.moveTo(56, y + shift)
    ctx.lineTo(94, y + shift)
  }
  ctx.stroke()
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  // tatami mats
  ctx.fillStyle = '#7d7b52'
  ctx.fillRect(0, 0, W, H)
  for (let y = 0; y < H; y += 75) {
    for (let x = -75; x < W; x += 150) {
      const left = x + ((y / 75) % 2) * 75
      ctx.fillStyle = (x + y) % 100 ? '#86845a' : '#777550'
      ctx.fillRect(left, y, 150, 75)
      ctx.fillStyle = '#2c3524'
      ctx.fillRect(left, y, 150, 4)
    }
  }
  const shade = ctx.createRadialGradient(...CENTER, 40, ...CENTER, 330)
  shade.addColorStop(0, 'rgba(24, 14, 8, 0.1)')
  shade.addColorStop(1, 'rgba(24, 14, 8, 0.85)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, W, H)

  ctx.lineCap = 'butt'
  ctx.strokeStyle = '#4b2c1b'
  ctx.lineWidth = 20
  ctx.beginPath()
  ctx.arc(...CENTER, REACH + 12, -75 * RAD, 35 * RAD)
  ctx.stroke()
  for (const [color, wide] of [
    ['#d9c08c', 9],
    ['#2a201a', 6],
    ['#c93a30', 3],
  ]) {
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.arc(...CENTER, REACH + 8, (TARGET - 90 - wide) * RAD, (TARGET - 90 + wide) * RAD)
    ctx.stroke()
  }

  for (const [color, turn] of THROWS[level]) {
    ctx.globalAlpha = 0.55
    ctx.strokeStyle = color
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(...at(turn, 40))
    ctx.lineTo(...at(turn, REACH - 12))
    ctx.stroke()
    ctx.globalAlpha = 1
    star(ctx, at(turn, REACH - 2), 15, color, turn)
  }

  ctx.fillStyle = '#20242f'
  ctx.beginPath()
  ctx.ellipse(...CENTER, 31, 17, TARGET * RAD, 0, 7)
  ctx.fill()
  ctx.fillStyle = '#2e3444'
  ctx.beginPath()
  ctx.arc(...CENTER, 14, 0, 7)
  ctx.fill()
  ctx.strokeStyle = '#c02a30'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.fillStyle = 'rgba(12, 14, 22, 0.85)'
  ctx.beginPath()
  ctx.roundRect(16, 14, 122, 94, 10)
  ctx.fill()
  hand(ctx, 38, SLOW, 1)
  hand(ctx, 84, FAST, 3)
  cache.set(level, canvas)
  return canvas
}

export function drawMouseAcceleration(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
