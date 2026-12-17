const LEFT_EAR = '#4fd1c5'
const RIGHT_EAR = '#f0a04b'
const WAVE = '#7dffb0'

function drawFloor(ctx, w, h) {
  const floor = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6)
  floor.addColorStop(0, '#2a2d38')
  floor.addColorStop(1, '#12141a')
  ctx.fillStyle = floor
  ctx.fillRect(0, 0, w, h)
}

// seen from above, facing up
function drawHead(ctx, x, y, size) {
  ctx.fillStyle = '#c9c3b8'
  ctx.beginPath()
  ctx.moveTo(x - size * 0.2, y - size * 0.9)
  ctx.lineTo(x, y - size * 1.3)
  ctx.lineTo(x + size * 0.2, y - size * 0.9)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x, y, size * 0.85, size, 0, 0, Math.PI * 2)
  ctx.fill()
  for (const [side, color] of [
    [-1, LEFT_EAR],
    [1, RIGHT_EAR],
  ]) {
    ctx.fillStyle = color
    ctx.fillRect(x + side * size * 0.85 - size * 0.12, y - size * 0.3, size * 0.24, size * 0.6)
  }
}

function drawDrone(ctx, x, y, size, alpha) {
  ctx.globalAlpha = alpha
  ctx.strokeStyle = '#9aa0aa'
  ctx.lineWidth = size * 0.15
  ctx.beginPath()
  ctx.moveTo(x - size, y - size)
  ctx.lineTo(x + size, y + size)
  ctx.moveTo(x + size, y - size)
  ctx.lineTo(x - size, y + size)
  ctx.stroke()
  ctx.fillStyle = WAVE
  ctx.beginPath()
  ctx.arc(x, y, size * 0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

// levels: Off (the sound sits inside the head), On (it comes from where the drone is)
export function drawSpatialAudio(ctx, w, h, level) {
  drawFloor(ctx, w, h)
  const head = { x: w * 0.55, y: h * 0.4 }
  const drone = { x: w * 0.2, y: h * 0.82 }
  const size = h * 0.09

  ctx.strokeStyle = WAVE
  ctx.lineWidth = Math.max(1.5, h * 0.012)
  if (level === 0) {
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha = 0.7 - i * 0.15
      ctx.beginPath()
      ctx.arc(head.x, head.y, size * (1.2 + i * 0.5), 0, Math.PI * 2)
      ctx.stroke()
    }
  } else {
    const toward = Math.atan2(head.y - drone.y, head.x - drone.x)
    const reach = Math.hypot(head.x - drone.x, head.y - drone.y)
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.85 - i * 0.15
      ctx.beginPath()
      ctx.arc(drone.x, drone.y, reach * i * 0.22, toward - 0.5, toward + 0.5)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1

  drawDrone(ctx, drone.x, drone.y, size * 0.6, level === 0 ? 0.35 : 1)
  drawHead(ctx, head.x, head.y, size)
}
