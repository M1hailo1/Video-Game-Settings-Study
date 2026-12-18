import { response } from './stick.js'

const ZONE = '255, 107, 107'
const OUTPUT = '#4fd1c5'
const INPUT = '#ffb454'
const TRAIL = 70

function prepare(canvas) {
  const dpr = window.devicePixelRatio
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return null
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  return { ctx, w, h }
}

function dot(ctx, x, y, radius, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

// the stick from above: the dead zone, where the stick is and what the game gets
export function drawGauge(canvas, { raw, out, settings, trail }) {
  trail.push(out)
  if (trail.length > TRAIL) trail.shift()
  const area = prepare(canvas)
  if (!area) return
  const { ctx, w, h } = area
  const cx = w / 2
  const cy = h / 2
  const r = Math.min(w, h) / 2 - 8
  const zone = settings.size * r

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)'
  ctx.fill()
  ctx.clip()
  if (settings.shape === 'axial') {
    // inside a band only one axis is ignored, in the middle both are
    ctx.fillStyle = `rgba(${ZONE}, 0.2)`
    ctx.fillRect(cx - zone, 0, zone * 2, h)
    ctx.fillRect(0, cy - zone, w, zone * 2)
    ctx.fillStyle = `rgba(${ZONE}, 0.3)`
    ctx.fillRect(cx - zone, cy - zone, zone * 2, zone * 2)
  } else {
    dot(ctx, cx, cy, zone, `rgba(${ZONE}, 0.45)`)
  }
  ctx.restore()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(cx - r, cy)
  ctx.lineTo(cx + r, cy)
  ctx.moveTo(cx, cy - r)
  ctx.lineTo(cx, cy + r)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = OUTPUT
  ctx.globalAlpha = 0.5
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const point of trail) ctx.lineTo(cx + point.x * r, cy - point.y * r)
  ctx.stroke()
  ctx.globalAlpha = 1

  dot(ctx, cx + out.x * r, cy - out.y * r, 6, OUTPUT)
  dot(ctx, cx + raw.x * r, cy - raw.y * r, 4, INPUT)
}

// tilt to the right, what the game gets upwards
export function drawResponse(canvas, { raw, settings }) {
  const area = prepare(canvas)
  if (!area) return
  const { ctx, w, h } = area
  const { size, shape, rescale } = settings
  const pad = 8
  const px = (value) => pad + value * (w - pad * 2)
  const py = (value) => h - pad - value * (h - pad * 2)

  ctx.fillStyle = `rgba(${ZONE}, 0.25)`
  ctx.fillRect(px(0), py(1), px(size) - px(0), py(0) - py(1))
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(px(0), py(1), px(1) - px(0), py(0) - py(1))
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(px(0), py(0))
  ctx.lineTo(px(1), py(1))
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = OUTPUT
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(px(0), py(0))
  ctx.lineTo(px(size), py(0))
  ctx.lineTo(px(size), py(rescale ? 0 : size))
  ctx.lineTo(px(1), py(1))
  ctx.stroke()

  // per axis, the curve belongs to one axis, so follow the one tilted further
  const tilt =
    shape === 'axial' ? Math.max(Math.abs(raw.x), Math.abs(raw.y)) : Math.hypot(raw.x, raw.y)
  dot(ctx, px(tilt), py(response(tilt, size, rescale)), 5, INPUT)
}
