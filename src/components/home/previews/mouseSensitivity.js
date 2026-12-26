import { makeCanvas } from './canvas.js'

// the same hand movement on every level, but the player above it turns more each time
const W = 480
const H = 300
const TURNS = [28, 70, 165]
const CENTER = [W / 2, 150]
const REACH = 112

function person(ctx, angle, alpha) {
  ctx.save()
  ctx.translate(...CENTER)
  ctx.rotate(angle)
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#d9dde8'
  ctx.beginPath()
  ctx.roundRect(-5, -52, 10, 42, 4)
  ctx.fill()
  ctx.fillStyle = '#6d7890'
  ctx.beginPath()
  ctx.ellipse(0, 0, 32, 17, 0, 0, 7)
  ctx.fill()
  ctx.fillStyle = '#e8b48a'
  ctx.beginPath()
  ctx.arc(0, 0, 14, 0, 7)
  ctx.fill()
  ctx.restore()
}

function mouse(ctx, x, y, alpha) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#e8eaf0'
  ctx.beginPath()
  ctx.roundRect(x - 14, y - 24, 28, 48, 14)
  ctx.fill()
  ctx.fillStyle = '#3a4152'
  ctx.beginPath()
  ctx.roundRect(x - 2.5, y - 18, 5, 12, 2.5)
  ctx.fill()
  ctx.restore()
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const floor = ctx.createRadialGradient(...CENTER, 10, ...CENTER, 300)
  floor.addColorStop(0, '#574066')
  floor.addColorStop(1, '#1c1830')
  ctx.fillStyle = floor
  ctx.fillRect(0, 0, W, H)

  const [from, to] = [-Math.PI / 2, ((TURNS[level] - 90) * Math.PI) / 180]
  ctx.fillStyle = 'rgba(255, 180, 84, 0.3)'
  ctx.beginPath()
  ctx.moveTo(...CENTER)
  ctx.arc(...CENTER, REACH, from, to)
  ctx.fill()
  ctx.strokeStyle = '#ffb454'
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.arc(...CENTER, REACH, from, to - 0.06)
  ctx.stroke()
  ctx.save()
  ctx.translate(CENTER[0] + Math.cos(to) * REACH, CENTER[1] + Math.sin(to) * REACH)
  ctx.rotate(to)
  ctx.fillStyle = '#ffb454'
  ctx.beginPath()
  ctx.moveTo(-15, -13)
  ctx.lineTo(15, -13)
  ctx.lineTo(0, 11)
  ctx.fill()
  ctx.restore()
  person(ctx, 0, 0.3)
  person(ctx, to - from, 1)

  // the pad in the corner, where nothing changes
  ctx.fillStyle = 'rgba(12, 14, 22, 0.85)'
  ctx.beginPath()
  ctx.roundRect(24, 196, 132, 84, 10)
  ctx.fill()
  mouse(ctx, 54, 238, 0.35)
  mouse(ctx, 126, 238, 1)
  ctx.strokeStyle = '#4fd1c5'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(66, 238)
  ctx.lineTo(98, 238)
  ctx.stroke()
  ctx.fillStyle = '#4fd1c5'
  ctx.beginPath()
  ctx.moveTo(96, 229)
  ctx.lineTo(109, 238)
  ctx.lineTo(96, 247)
  ctx.fill()
  cache.set(level, canvas)
  return canvas
}

export function drawMouseSensitivity(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
