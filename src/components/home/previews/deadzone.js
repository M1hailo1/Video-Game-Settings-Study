const SIZES = [0.08, 0.2, 0.36]
// a slightly worn stick that nobody touches
const REST = { x: 0.13, y: 0.08 }

// levels: Small, Medium, Large; the stick from above, with an arrow while the camera drifts
export function drawDeadzone(ctx, w, h, level) {
  const background = ctx.createLinearGradient(0, 0, 0, h)
  background.addColorStop(0, '#2a3040')
  background.addColorStop(1, '#181c26')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, w, h)

  const cx = w / 2
  const cy = h / 2
  const r = h * 0.4
  const circle = (x, y, radius) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
  }

  ctx.fillStyle = '#0f1219'
  circle(cx, cy, r)
  ctx.fill()
  ctx.strokeStyle = '#5d6579'
  ctx.lineWidth = Math.max(2, h * 0.015)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(cx - r, cy)
  ctx.lineTo(cx + r, cy)
  ctx.moveTo(cx, cy - r)
  ctx.lineTo(cx, cy + r)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255, 107, 107, 0.4)'
  circle(cx, cy, r * SIZES[level])
  ctx.fill()
  ctx.strokeStyle = '#ff6b6b'
  ctx.lineWidth = Math.max(1.5, h * 0.008)
  ctx.stroke()

  const x = cx + REST.x * r
  const y = cy - REST.y * r
  const drifting = Math.hypot(REST.x, REST.y) > SIZES[level]
  if (drifting) {
    const angle = Math.atan2(-REST.y, REST.x)
    const length = r * 0.6
    const head = r * 0.13
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.strokeStyle = '#4fd1c5'
    ctx.lineWidth = Math.max(2, h * 0.016)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(length, 0)
    ctx.moveTo(length - head, -head)
    ctx.lineTo(length, 0)
    ctx.lineTo(length - head, head)
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle = '#ffb454'
  circle(x, y, Math.max(3, h * 0.026))
  ctx.fill()
}
