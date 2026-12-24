import { lerp } from './canvas.js'

const REAL = '#4fd1c5'
const GENERATED = '#ffb454'
const BASE = 30

function drawCar(ctx, x, y, size, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x - size, y - size * 0.5, size * 2, size * 0.42, size * 0.12)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x - size * 0.62, y - size * 0.45)
  ctx.lineTo(x - size * 0.35, y - size * 0.82)
  ctx.lineTo(x + size * 0.3, y - size * 0.82)
  ctx.lineTo(x + size * 0.62, y - size * 0.45)
  ctx.fill()
  for (const wheel of [-0.55, 0.55]) {
    ctx.beginPath()
    ctx.arc(x + size * wheel, y - size * 0.1, size * 0.19, 0, Math.PI * 2)
    ctx.fill()
  }
}

// the same drive as pictures under each other: two are drawn, the ones between them are generated
export function drawFrameGeneration(ctx, w, h, level) {
  ctx.fillStyle = '#141a26'
  ctx.fillRect(0, 0, w, h)
  const parts = level + 1
  const top = h * 0.14
  const height = h * 0.6
  const left = w * 0.06
  const count = parts + 1
  const gap = w * 0.012
  const width = (w - left * 2 - gap * (count - 1)) / count

  for (let i = 0; i < count; i++) {
    const real = i % parts === 0
    const x = left + i * (width + gap)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, top, width, height)
    ctx.clip()
    const sky = ctx.createLinearGradient(0, top, 0, top + height)
    sky.addColorStop(0, '#5d8fc9')
    sky.addColorStop(0.62, '#f3c9a4')
    ctx.fillStyle = sky
    ctx.fillRect(x, top, width, height)
    ctx.fillStyle = '#565a63'
    ctx.fillRect(x, top + height * 0.62, width, height * 0.38)
    ctx.fillStyle = '#f4f1e8'
    ctx.fillRect(x, top + height * 0.9, width, height * 0.025)
    const size = Math.min(width * 0.3, height * 0.24)
    const travelled = lerp(0.24, 0.76, i / parts)
    drawCar(ctx, x + width * travelled, top + height * 0.82, size, '#d8412a')
    ctx.restore()
    ctx.strokeStyle = real ? REAL : GENERATED
    ctx.lineWidth = 3
    ctx.setLineDash(real ? [] : [7, 5])
    ctx.strokeRect(x, top, width, height)
    ctx.setLineDash([])
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.round(h * 0.085)}px sans-serif`
  ctx.fillStyle = level ? GENERATED : REAL
  const label = level ? `${BASE} → ${BASE * parts} FPS` : `${BASE} FPS`
  ctx.fillText(label, w / 2, h * 0.87)
}
