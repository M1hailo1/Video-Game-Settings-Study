const RED = '#b8432f'
const TEAL = '#23877a'
const WALL = '#c4beb2'
const FLOOR = '#8d867b'

function polygon(ctx, color, points) {
  ctx.fillStyle = color
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.fill()
}

function drawRoom(ctx, w, h) {
  polygon(ctx, '#a39d92', [
    [0, 0],
    [w, 0],
    [w * 0.8, h * 0.16],
    [w * 0.2, h * 0.16],
  ])
  polygon(ctx, RED, [
    [0, 0],
    [w * 0.2, h * 0.16],
    [w * 0.2, h * 0.64],
    [0, h],
  ])
  polygon(ctx, TEAL, [
    [w, 0],
    [w * 0.8, h * 0.16],
    [w * 0.8, h * 0.64],
    [w, h],
  ])
  ctx.fillStyle = WALL
  ctx.fillRect(w * 0.2, h * 0.16, w * 0.6, h * 0.48)
  polygon(ctx, FLOOR, [
    [w * 0.2, h * 0.64],
    [w * 0.8, h * 0.64],
    [w, h],
    [0, h],
  ])
  polygon(ctx, '#fffdf2', [
    [w * 0.4, h * 0.05],
    [w * 0.6, h * 0.05],
    [w * 0.57, h * 0.1],
    [w * 0.43, h * 0.1],
  ])
}

function drawShadow(ctx, x, y, rx, ry, soft) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, ry / rx)
  const r = soft ? rx * 1.35 : rx
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, r)
  shade.addColorStop(0, 'rgba(20, 16, 12, 0.7)')
  shade.addColorStop(soft ? 0.4 : 0.97, 'rgba(20, 16, 12, 0.6)')
  shade.addColorStop(1, 'rgba(20, 16, 12, 0)')
  ctx.fillStyle = shade
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// the same light from the colored walls that a real ray would carry over
function drawBounce(ctx, w, h) {
  for (const [from, color] of [
    [0.2, '200, 60, 35'],
    [0.8, '20, 150, 130'],
  ]) {
    const glow = ctx.createLinearGradient(w * from, 0, w * 0.5, 0)
    glow.addColorStop(0, `rgba(${color}, 0.42)`)
    glow.addColorStop(1, `rgba(${color}, 0)`)
    const edge = from < 0.5 ? 0 : w
    polygon(ctx, glow, [
      [w * from, h * 0.16],
      [w * 0.5, h * 0.16],
      [w * 0.5, h],
      [edge, h],
      [w * from, h * 0.64],
    ])
  }
}

function drawMirrorBall(ctx, x, y, r, reflects) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.clip()
  if (reflects) {
    ctx.fillStyle = WALL
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
    ctx.fillStyle = FLOOR
    ctx.fillRect(x - r, y + r * 0.2, r * 2, r)
    ctx.fillStyle = RED
    ctx.fillRect(x - r, y - r, r * 0.55, r * 1.6)
    ctx.fillStyle = TEAL
    ctx.fillRect(x + r * 0.55, y - r, r * 0.5, r * 1.6)
    ctx.fillStyle = '#3f58b5'
    ctx.fillRect(x + r * 0.18, y, r * 0.3, r * 0.35)
  } else {
    const plain = ctx.createLinearGradient(0, y - r, 0, y + r)
    plain.addColorStop(0, '#e4e4e2')
    plain.addColorStop(1, '#6c6a66')
    ctx.fillStyle = plain
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(x, y - r * 0.68, r * 0.3, r * 0.12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// levels: Off, Low (shadows), High (+ reflections), Path tracing (+ bounced light)
export function drawRayTracing(ctx, w, h, level) {
  drawRoom(ctx, w, h)
  if (level === 3) drawBounce(ctx, w, h)

  const r = h * 0.17
  const ball = { x: w * 0.38, y: h * 0.63 }
  const box = { x: w * 0.57, y: h * 0.56, size: h * 0.24 }

  if (level >= 2) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, h * 0.64, w, h)
    ctx.clip()
    ctx.globalAlpha = 0.3
    drawMirrorBall(ctx, ball.x, ball.y + r * 2, r, true)
    ctx.fillStyle = '#3f58b5'
    ctx.fillRect(box.x, box.y + box.size, box.size, box.size * 0.7)
    ctx.restore()
  }

  drawShadow(ctx, ball.x - w * 0.015, ball.y + r * 0.95, r * 1.05, r * 0.28, level > 0)
  drawShadow(ctx, box.x + box.size * 0.6, box.y + box.size, box.size * 0.75, r * 0.26, level > 0)

  ctx.fillStyle = '#3f58b5'
  ctx.fillRect(box.x, box.y, box.size, box.size)
  polygon(ctx, '#6a82da', [
    [box.x, box.y],
    [box.x + box.size * 0.12, box.y - h * 0.045],
    [box.x + box.size * 0.88, box.y - h * 0.045],
    [box.x + box.size, box.y],
  ])
  drawMirrorBall(ctx, ball.x, ball.y, r, level >= 2)
}
