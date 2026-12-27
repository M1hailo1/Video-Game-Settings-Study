import { makeCanvas } from './canvas.js'

// a controller whose motors and waves grow with the level
const W = 480
const H = 300
const CENTER = [W / 2, 142]
const STRENGTH = [0, 0.4, 1]

function outline(ctx) {
  ctx.beginPath()
  ctx.moveTo(-88, -62)
  ctx.bezierCurveTo(-40, -70, 40, -70, 88, -62)
  ctx.bezierCurveTo(128, -54, 140, 10, 144, 58)
  ctx.bezierCurveTo(146, 100, 104, 104, 86, 66)
  ctx.bezierCurveTo(74, 44, 60, 40, 40, 40)
  ctx.lineTo(-40, 40)
  ctx.bezierCurveTo(-60, 40, -74, 44, -86, 66)
  ctx.bezierCurveTo(-104, 104, -146, 100, -144, 58)
  ctx.bezierCurveTo(-140, 10, -128, -54, -88, -62)
  ctx.closePath()
}

function motor(ctx, x, y, radius, turn, color) {
  ctx.fillStyle = '#7d8696'
  ctx.beginPath()
  ctx.arc(x, y, radius * 0.62, 0, 7)
  ctx.fill()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, radius, turn, turn + Math.PI)
  ctx.fill()
  ctx.fillStyle = '#e8eaf0'
  ctx.beginPath()
  ctx.arc(x, y, radius * 0.17, 0, 7)
  ctx.fill()
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const strength = STRENGTH[level]
  const back = ctx.createRadialGradient(...CENTER, 20, ...CENTER, 300)
  back.addColorStop(0, '#2b3854')
  back.addColorStop(1, '#0e121d')
  ctx.fillStyle = back
  ctx.fillRect(0, 0, W, H)
  ctx.translate(...CENTER)

  // waves on both sides, long ones from the big motor and dense ones from the small one
  ctx.lineCap = 'round'
  for (let i = 0; i < 5; i++) {
    const fade = strength * (1 - i / 5)
    if (fade < 0.12) continue
    ctx.lineWidth = 5 * strength + 1
    ctx.strokeStyle = `rgba(255, 180, 84, ${fade})`
    ctx.beginPath()
    ctx.arc(-112, 38, 62 + i * 21, Math.PI * 0.78, Math.PI * 1.22)
    ctx.stroke()
    ctx.lineWidth = 3 * strength + 1
    ctx.strokeStyle = `rgba(79, 209, 197, ${fade})`
    ctx.beginPath()
    ctx.arc(112, 38, 56 + i * 12, -Math.PI * 0.2, Math.PI * 0.2)
    ctx.stroke()
  }

  // copies of the shell where it was a moment ago
  const shake = strength * 9
  ctx.lineWidth = 2
  for (const [x, y] of strength
    ? [
        [-shake, shake * 0.4],
        [shake, -shake * 0.4],
      ]
    : []) {
    ctx.save()
    ctx.translate(x, y)
    outline(ctx)
    ctx.strokeStyle = 'rgba(200, 220, 245, 0.35)'
    ctx.stroke()
    ctx.restore()
  }
  outline(ctx)
  ctx.fillStyle = 'rgba(150, 190, 230, 0.26)'
  ctx.fill()
  ctx.strokeStyle = '#c4d8ee'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#1f6b45'
  ctx.fillRect(-58, -34, 116, 46)
  motor(ctx, -112, 42, 23, 0.4, strength ? '#ffb454' : '#5d6472')
  motor(ctx, 112, 42, 16, 2.2, strength ? '#4fd1c5' : '#5d6472')

  for (const [x, y] of [
    [-76, -24],
    [44, 14],
  ]) {
    ctx.fillStyle = '#14161b'
    ctx.beginPath()
    ctx.arc(x, y, 18, 0, 7)
    ctx.fill()
    ctx.strokeStyle = '#4b5262'
    ctx.lineWidth = 4
    ctx.stroke()
  }
  ctx.fillStyle = '#20232b'
  ctx.fillRect(-60, 9, 34, 11)
  ctx.fillRect(-48.5, -2.5, 11, 34)
  const colors = ['#5fbf5a', '#d9484c', '#e0b13a', '#3f86d8']
  colors.forEach((color, i) => {
    const angle = Math.PI / 2 - (i * Math.PI) / 2
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(80 + Math.cos(angle) * 14, -24 + Math.sin(angle) * 14, 7, 0, 7)
    ctx.fill()
  })
  cache.set(level, canvas)
  return canvas
}

export function drawVibration(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
