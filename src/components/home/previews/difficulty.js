import { lerp, mixColor } from './canvas.js'

const ATTACK = '#ff4a3d'
const WAIT = '#ffc247'
const HERO = '#4fd1c5'
const ATTACKERS = [1, 2, 3, 2]
const HEALTH = [0.4, 0.65, 1, 0.65]

function drawFighter(ctx, x, ground, size, cloth, raised, side) {
  ctx.fillStyle = 'rgba(70, 32, 20, 0.35)'
  ctx.beginPath()
  ctx.ellipse(x, ground, size * 0.36, size * 0.08, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = cloth
  ctx.beginPath()
  ctx.moveTo(x - size * 0.13, ground - size * 0.76)
  ctx.lineTo(x + size * 0.13, ground - size * 0.76)
  ctx.lineTo(x + size * 0.26, ground - size * 0.04)
  ctx.lineTo(x - size * 0.26, ground - size * 0.04)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, ground - size * 0.84, size * 0.14, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#c4946e'
  ctx.beginPath()
  ctx.arc(x + side * size * 0.04, ground - size * 0.83, size * 0.08, 0, Math.PI * 2)
  ctx.fill()

  const hand = [x + side * size * 0.32, ground - size * (raised ? 0.96 : 0.5)]
  ctx.lineCap = 'round'
  ctx.strokeStyle = cloth
  ctx.lineWidth = size * 0.09
  ctx.beginPath()
  ctx.moveTo(x + side * size * 0.1, ground - size * 0.68)
  ctx.lineTo(...hand)
  ctx.stroke()
  ctx.strokeStyle = '#f6f0df'
  ctx.lineWidth = size * 0.045
  ctx.beginPath()
  ctx.moveTo(...hand)
  ctx.lineTo(hand[0] + side * size * 0.2, hand[1] - size * (raised ? 0.16 : 0.04))
  ctx.stroke()
  ctx.lineCap = 'butt'
}

function drawBar(ctx, x, y, width, height, part, color) {
  ctx.fillStyle = 'rgba(20, 12, 10, 0.8)'
  ctx.fillRect(x - width / 2, y, width, height)
  ctx.fillStyle = color
  ctx.fillRect(x - width / 2, y, width * part, height)
}

// harder = more health and more knives in the air at once; adaptive also draws how the level moves
export function drawDifficulty(ctx, w, h, level) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5)
  sky.addColorStop(0, '#4b2f56')
  sky.addColorStop(0.6, '#c9603f')
  sky.addColorStop(1, '#f0a565')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#ffe9c4'
  ctx.beginPath()
  ctx.arc(w * 0.16, h * 0.17, h * 0.055, 0, Math.PI * 2)
  ctx.arc(w * 0.25, h * 0.1, h * 0.025, 0, Math.PI * 2)
  ctx.fill()
  for (const [top, shade] of [
    [0.4, 0.2],
    [0.5, 0.7],
  ]) {
    ctx.fillStyle = mixColor([176, 96, 58], [218, 156, 94], shade)
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let i = 0; i <= 40; i++) {
      ctx.lineTo((i / 40) * w, h * (top + Math.sin(i * 0.22 + top * 20) * 0.03))
    }
    ctx.lineTo(w, h)
    ctx.fill()
  }

  const size = Math.min(h * 0.36, w * 0.2)
  const enemies = [0.33, 0.67, 0.13, 0.87]
  enemies.forEach((place, i) => {
    const attacks = i < ATTACKERS[level]
    const x = w * place
    const ground = h * (i < 2 ? 0.74 : 0.86)
    ctx.strokeStyle = attacks ? ATTACK : WAIT
    ctx.lineWidth = Math.max(2, h * 0.011)
    ctx.beginPath()
    ctx.ellipse(x, ground, size * 0.44, size * 0.13, 0, 0, Math.PI * 2)
    ctx.stroke()
    drawFighter(
      ctx,
      x,
      ground,
      size,
      attacks ? '#7c3325' : '#5f3a34',
      attacks,
      place < 0.5 ? 1 : -1,
    )
    drawBar(ctx, x, ground - size * 1.32, size * 0.85 * HEALTH[level], h * 0.026, 1, '#e2573f')
  })
  drawFighter(ctx, w / 2, h * 0.92, size * 1.08, '#3d4a52', false, 1)
  drawBar(ctx, w / 2, h * 0.94, w * 0.3, h * 0.03, lerp(1, 0.3, ATTACKERS[level] / 3), HERO)

  if (level !== 3) return
  ctx.fillStyle = 'rgba(18, 12, 10, 0.75)'
  ctx.fillRect(w * 0.34, h * 0.05, w * 0.62, h * 0.25)
  ctx.strokeStyle = HERO
  ctx.lineWidth = Math.max(2, h * 0.012)
  ctx.beginPath()
  ;[0.5, 0.35, 0.25, 0.6, 0.8, 0.55, 0.4, 0.3, 0.62, 0.5].forEach((value, i) =>
    ctx.lineTo(w * (0.37 + i * 0.0623), h * (0.07 + value * 0.21)),
  )
  ctx.stroke()
}
