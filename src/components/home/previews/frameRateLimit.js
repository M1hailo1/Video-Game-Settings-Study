import { lerp, mixColor } from './canvas.js'

// ball positions across the picture: more FPS means more of them
const COUNTS = [4, 8, 19, 23]
const HEAT = [0.2, 0.4, 0.75, 1]
const COLD = [79, 209, 197]
const HOT = [255, 90, 40]
// without a limit every frame takes a different time, so the steps are uneven
const UNEVEN = [0, 0.5, -0.4, 0.3, -0.5, 0.45, 0.1, -0.35]

// levels: 30, 60, 144, Unlimited; frames of a moving ball and how hot the card gets
export function drawFrameRateLimit(ctx, w, h, level) {
  const background = ctx.createLinearGradient(0, 0, 0, h)
  background.addColorStop(0, '#2a3040')
  background.addColorStop(1, '#181c26')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, w, h)

  const count = COUNTS[level]
  const left = w * 0.12
  const right = w * 0.88
  for (let i = 0; i < count; i++) {
    const shift = level === 3 && i < count - 1 ? UNEVEN[i % UNEVEN.length] : 0
    const t = Math.max(0, i + shift) / (count - 1)
    ctx.globalAlpha = i === count - 1 ? 1 : 0.25 + (0.35 * i) / count
    ctx.fillStyle = '#ffb454'
    ctx.beginPath()
    ctx.arc(lerp(left, right, t), h * (0.55 - Math.sin(t * Math.PI) * 0.3), h * 0.09, 0, 7)
    ctx.fill()
    ctx.strokeStyle = '#181c26'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  const barY = h * 0.8
  const barHeight = h * 0.07
  ctx.fillStyle = '#0f1219'
  ctx.beginPath()
  ctx.roundRect(left, barY, right - left, barHeight, barHeight / 2)
  ctx.fill()
  ctx.fillStyle = mixColor(COLD, HOT, HEAT[level])
  ctx.beginPath()
  ctx.roundRect(left, barY, (right - left) * HEAT[level], barHeight, barHeight / 2)
  ctx.fill()
}
