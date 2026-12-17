import { makeCanvas } from './canvas.js'

const LIGHT_COLORS = ['#ffd08a', '#ffb870', '#ffe6b0', '#ff9a7a', '#a8d8ff']
const LIGHTS = Array.from({ length: 11 }, (_, i) => ({
  x: 0.04 + i * 0.093,
  y: 0.2 + Math.sin(i * 0.6) * 0.04 + (i % 2) * 0.03,
  color: LIGHT_COLORS[i % LIGHT_COLORS.length],
}))

function drawBackground(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55)
  sky.addColorStop(0, '#0c1030')
  sky.addColorStop(1, '#232a55')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h * 0.55)
  ctx.fillStyle = '#121616'
  for (let i = 0; i < 7; i++) {
    const x = w * (i * 0.16 - 0.02)
    ctx.beginPath()
    ctx.moveTo(x, h * 0.55)
    ctx.lineTo(x + w * 0.08, h * (0.12 + (i % 3) * 0.06))
    ctx.lineTo(x + w * 0.16, h * 0.55)
    ctx.fill()
  }
  ctx.fillStyle = '#1d2619'
  ctx.fillRect(0, h * 0.5, w, h * 0.5)
}

function drawLights(ctx, w, h, radius) {
  for (const light of LIGHTS) {
    ctx.fillStyle = light.color
    ctx.beginPath()
    ctx.arc(light.x * w, light.y * h, radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

// squares shrink with distance; each row edge is projected like a camera would
function drawBoard(ctx, w, h) {
  const horizon = h * 0.3
  const edge = (row) => horizon + (h * 1.25 - horizon) / (1 + (5 - row) * 0.45)
  const across = (row, col) => w / 2 + (col * w * 0.16 * (edge(row) - horizon)) / (h - horizon)
  for (let row = 0; row < 5; row++) {
    for (let col = -5; col < 5; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#cfc6b3' : '#3b3a40'
      ctx.beginPath()
      ctx.moveTo(across(row, col), edge(row))
      ctx.lineTo(across(row, col + 1), edge(row))
      ctx.lineTo(across(row + 1, col + 1), edge(row + 1))
      ctx.lineTo(across(row + 1, col), edge(row + 1))
      ctx.fill()
    }
  }
}

function drawPiece(ctx, x, base, size, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, base, size * 0.42, size * 0.1, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x - size * 0.36, base)
  ctx.lineTo(x - size * 0.13, base - size * 0.6)
  ctx.lineTo(x + size * 0.13, base - size * 0.6)
  ctx.lineTo(x + size * 0.36, base)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, base - size * 0.72, size * 0.2, 0, Math.PI * 2)
  ctx.fill()
}

// levels: Off, Low (one blurred copy), High (bokeh discs)
export function drawDepthOfField(ctx, w, h, level, dpr) {
  const far = makeCanvas(w * dpr, h * dpr)
  const farCtx = far.getContext('2d')
  farCtx.scale(dpr, dpr)
  drawBackground(farCtx, w, h)
  if (level !== 2) drawLights(farCtx, w, h, h * 0.018)

  if (level === 0) {
    ctx.drawImage(far, 0, 0, w, h)
  } else {
    // shrinking and stretching back is a cheap blur; two steps keep it smooth
    let small = far
    for (const factor of [3, 3]) {
      const next = makeCanvas(small.width / factor, small.height / factor)
      next.getContext('2d').drawImage(small, 0, 0, next.width, next.height)
      small = next
    }
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(small, 0, 0, w, h)
  }

  if (level === 2) {
    ctx.globalAlpha = 0.55
    ctx.globalCompositeOperation = 'lighter'
    drawLights(ctx, w, h, h * 0.06)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }

  drawBoard(ctx, w, h)
  drawPiece(ctx, w * 0.3, h * 0.78, h * 0.28, '#e9dfc8')
  drawPiece(ctx, w * 0.55, h * 0.72, h * 0.22, '#26232a')
  drawPiece(ctx, w * 0.75, h * 0.86, h * 0.34, '#e9dfc8')
}
