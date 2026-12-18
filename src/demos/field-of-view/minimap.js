import { COMPARE_FOV, HALF_WIDTH, NEARBY } from './fov.js'

const VIEW = '79, 209, 197'

function cone(ctx, x, y, yaw, fov, radius) {
  const half = (fov * Math.PI) / 360
  const ahead = -Math.PI / 2 - yaw
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x, y, radius, ahead - half, ahead + half)
  ctx.closePath()
}

// the player stays in the middle and the hallway runs upwards
export function drawMinimap(canvas, { yaw, fov, targets, comparing }) {
  const dpr = window.devicePixelRatio
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const x = w / 2
  const y = h / 2
  const scale = (h / 2 - 6) / NEARBY

  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)'
  ctx.fillRect(x - HALF_WIDTH * scale, 0, HALF_WIDTH * 2 * scale, h)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.fillRect(x - HALF_WIDTH * scale - 2, 0, 2, h)
  ctx.fillRect(x + HALF_WIDTH * scale, 0, 2, h)

  cone(ctx, x, y, yaw, fov, NEARBY * scale)
  ctx.fillStyle = `rgba(${VIEW}, 0.22)`
  ctx.fill()
  ctx.strokeStyle = `rgb(${VIEW})`
  ctx.lineWidth = 1.5
  ctx.stroke()

  if (comparing) {
    cone(ctx, x, y, yaw, COMPARE_FOV, NEARBY * scale)
    ctx.setLineDash([4, 4])
    ctx.strokeStyle = '#fff'
    ctx.stroke()
    ctx.setLineDash([])
  }

  for (const target of targets) {
    ctx.beginPath()
    ctx.arc(x + target.x * scale, y - target.ahead * scale, 4, 0, Math.PI * 2)
    if (target.visible) {
      ctx.fillStyle = '#ff8a4a'
      ctx.fill()
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.stroke()
    }
  }

  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x, y, 3.5, 0, Math.PI * 2)
  ctx.fill()
}
