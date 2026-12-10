import { makeCanvas } from './canvas.js'

// how many blurred copies get added back, and how strongly
const PASSES = [
  { count: 0, strength: 0 },
  { count: 3, strength: 0.75 },
  { count: 4, strength: 1 },
]

const WINDOWS = Array.from({ length: 40 }, (_, i) => ({
  building: i % 4,
  col: (i * 7) % 3,
  row: (i * 5) % 6,
  lit: (i * 13) % 5 < 2,
}))

function drawLights(ctx, w, h) {
  ctx.fillStyle = '#ffd27a'
  for (const win of WINDOWS) {
    if (!win.lit) continue
    const x = w * (0.06 + win.building * 0.24) + win.col * w * 0.035
    const y = h * (0.3 + win.building * 0.04) + win.row * h * 0.07
    ctx.fillRect(x, y, w * 0.02, h * 0.035)
  }

  ctx.fillStyle = '#fff6dc'
  for (const x of [0.2, 0.5, 0.8]) {
    ctx.beginPath()
    ctx.arc(w * x, h * 0.62, h * 0.025, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.lineWidth = 4
  ctx.strokeStyle = '#5ff5ff'
  ctx.beginPath()
  ctx.arc(w * 0.66, h * 0.24, h * 0.09, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#ff5fd2'
  ctx.beginPath()
  ctx.moveTo(w * 0.58, h * 0.4)
  ctx.lineTo(w * 0.62, h * 0.36)
  ctx.lineTo(w * 0.66, h * 0.4)
  ctx.lineTo(w * 0.7, h * 0.36)
  ctx.lineTo(w * 0.74, h * 0.4)
  ctx.stroke()
}

function drawCity(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#04050c')
  sky.addColorStop(1, '#161c38')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#0b0d18'
  for (let b = 0; b < 4; b++) {
    ctx.fillRect(w * (0.04 + b * 0.24), h * (0.26 + b * 0.04), w * 0.14, h)
  }
  ctx.fillStyle = '#07080f'
  ctx.fillRect(0, h * 0.7, w, h * 0.3)
  ctx.fillStyle = '#20232f'
  for (const x of [0.2, 0.5, 0.8]) ctx.fillRect(w * x - 2, h * 0.62, 4, h * 0.1)
}

export function drawBloom(ctx, w, h, level, dpr) {
  drawCity(ctx, w, h)
  drawLights(ctx, w, h)

  const { count, strength } = PASSES[level]
  if (!count) return

  // real bloom: keep only the bright parts, shrink them a few times, add the blurry copies back
  let source = makeCanvas(w * dpr, h * dpr)
  const brightCtx = source.getContext('2d')
  brightCtx.scale(dpr, dpr)
  drawLights(brightCtx, w, h)

  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < count + 1; i++) {
    const next = makeCanvas(source.width / 2, source.height / 2)
    next.getContext('2d').drawImage(source, 0, 0, next.width, next.height)
    source = next
    if (i === 0) continue
    ctx.globalAlpha = strength
    ctx.drawImage(source, 0, 0, w, h)
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
