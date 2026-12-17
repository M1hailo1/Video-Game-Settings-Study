import { makeCanvas } from './canvas.js'

// smear length as a share of the width; the camera follows the car, so the world blurs
const SMEARS = [0, 0.05, 0.12]
const COPIES = 16

function drawWorld(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.5)
  sky.addColorStop(0, '#6f9fd0')
  sky.addColorStop(1, '#b9d6ee')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h * 0.5)

  ctx.fillStyle = '#2f6b34'
  for (let i = 0; i < 9; i++) {
    const x = w * (i * 0.12 + 0.02)
    ctx.beginPath()
    ctx.moveTo(x, h * 0.5)
    ctx.lineTo(x + w * 0.035, h * (0.3 + (i % 3) * 0.04))
    ctx.lineTo(x + w * 0.07, h * 0.5)
    ctx.fill()
  }

  ctx.fillStyle = '#4f8a3a'
  ctx.fillRect(0, h * 0.5, w, h * 0.12)
  ctx.fillStyle = '#e8e8e8'
  for (let x = 0; x < w; x += w * 0.08) ctx.fillRect(x, h * 0.45, w * 0.015, h * 0.09)

  const stripe = w * 0.06
  for (let x = 0; x < w; x += stripe) {
    ctx.fillStyle = Math.round(x / stripe) % 2 ? '#e8e8e8' : '#c0392b'
    ctx.fillRect(x, h * 0.62, stripe, h * 0.04)
  }
  ctx.fillStyle = '#3b3d42'
  ctx.fillRect(0, h * 0.66, w, h * 0.34)
  ctx.fillStyle = '#d9d9d9'
  for (let x = 0; x < w; x += w * 0.2) ctx.fillRect(x, h * 0.86, w * 0.1, h * 0.02)
}

function drawCar(ctx, w, h, spinning) {
  const x = w * 0.3
  const y = h * 0.66
  ctx.fillStyle = '#1b1d22'
  ctx.fillRect(x + w * 0.1, y - h * 0.15, w * 0.16, h * 0.08)
  ctx.fillStyle = '#d4402a'
  ctx.fillRect(x, y - h * 0.08, w * 0.4, h * 0.1)
  ctx.fillStyle = '#f4f1e8'
  ctx.fillRect(x, y - h * 0.05, w * 0.4, h * 0.02)

  for (const wheel of [0.08, 0.32]) {
    const cx = x + w * wheel
    const cy = y + h * 0.03
    const r = h * 0.065
    ctx.fillStyle = '#17181b'
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
    // blurred spokes merge into a grey disc
    ctx.fillStyle = spinning ? 'rgba(217, 220, 226, 0.45)' : '#d9dce2'
    if (spinning) {
      ctx.beginPath()
      ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2)
      ctx.fill()
      continue
    }
    for (let i = 0; i < 5; i++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((i / 5) * Math.PI * 2)
      ctx.fillRect(-r * 0.06, 0, r * 0.12, r * 0.65)
      ctx.restore()
    }
  }
}

export function drawMotionBlur(ctx, w, h, level, dpr) {
  const smear = SMEARS[level] * w
  // the sharp world also fills the strips at the edges that the shifted copies leave uncovered
  drawWorld(ctx, w, h)
  if (!smear) {
    drawCar(ctx, w, h, false)
    return
  }

  const world = makeCanvas(w * dpr, h * dpr)
  const worldCtx = world.getContext('2d')
  worldCtx.scale(dpr, dpr)
  drawWorld(worldCtx, w, h)

  // copies spread along the motion, each blended in so the result is their average
  for (let i = 0; i < COPIES; i++) {
    ctx.globalAlpha = 1 / (i + 1)
    const offset = (i / (COPIES - 1) - 0.5) * smear
    ctx.drawImage(world, offset, 0, w, h)
  }
  ctx.globalAlpha = 1
  drawCar(ctx, w, h, true)
}
