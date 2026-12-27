import { COLORS, FASTEST, gainAt, MAX_GAIN, TARGET } from './accel.js'

const FONT = '10px system-ui, sans-serif'
const RAD = Math.PI / 180

function prepare(canvas) {
  const dpr = window.devicePixelRatio
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  if (!w || !h) return null
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.font = FONT
  return { ctx, w, h }
}

const dot = (ctx, x, y, radius, color) => {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 7)
  ctx.fill()
}

// hand speed from left to right, how much the camera turns per cm from bottom to top
export function drawCurve(canvas, on, speed) {
  const area = prepare(canvas)
  if (!area) return
  const { ctx, w, h } = area
  const [left, bottom, top] = [26, h - 16, 8]
  const x = (value) => left + (Math.min(value, FASTEST) / FASTEST) * (w - left - 8)
  const y = (gain) => bottom - (gain / (MAX_GAIN + 0.2)) * (bottom - top)

  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
  ctx.fillStyle = '#9aa3b5'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  ctx.beginPath()
  for (const gain of [0, 1, 2]) {
    ctx.moveTo(left, y(gain))
    ctx.lineTo(w - 8, y(gain))
    ctx.fillText(`${gain}×`, left - 5, y(gain))
  }
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (const value of [50, 100, 150]) ctx.fillText(value, x(value), bottom + 4)

  const line = (accelerated, color, width) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (let v = 0; v <= FASTEST; v += 2) ctx.lineTo(x(v), y(gainAt(v, accelerated)))
    ctx.stroke()
  }
  line(!on, 'rgba(255, 255, 255, 0.28)', 1.5)
  line(on, '#ffb454', 2.5)

  const [px, py] = [x(speed), y(gainAt(speed, on))]
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(px, bottom)
  ctx.lineTo(px, py)
  ctx.stroke()
  dot(ctx, px, py, 5, '#fff')
}

// the player from above: every thrown star is a line at the angle where it went
export function drawTurns(canvas, { stars, aim, dark }) {
  const area = prepare(canvas)
  if (!area) return
  const { ctx, w, h } = area
  const [cx, cy] = [w / 2, h / 2]
  const radius = Math.min(w, h) / 2 - 6
  const at = (turn, far) => [cx + Math.sin(turn * RAD) * far, cy - Math.cos(turn * RAD) * far]
  const ray = (turn, from, to) => {
    ctx.beginPath()
    ctx.moveTo(...at(turn, from))
    ctx.lineTo(...at(turn, to))
    ctx.stroke()
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, 7)
  ctx.fill()
  ctx.stroke()
  // the target
  ctx.strokeStyle = '#e0524a'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.arc(cx, cy, radius, (TARGET - 90 - 6) * RAD, (TARGET - 90 + 6) * RAD)
  ctx.stroke()

  stars.forEach(({ turn, tempo }, i) => {
    const last = i === stars.length - 1
    ctx.globalAlpha = last ? 1 : 0.5
    ctx.strokeStyle = COLORS[tempo]
    ctx.lineWidth = last ? 2.5 : 1.2
    ray(turn, 12, radius - 6)
    dot(ctx, ...at(turn, radius - 6), last ? 4 : 2.5, COLORS[tempo])
  })
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2
  // in the dark this would give the answer away
  if (!dark) ray(aim.turn, 0, 20)
  dot(ctx, cx, cy, 6, '#fff')
}
