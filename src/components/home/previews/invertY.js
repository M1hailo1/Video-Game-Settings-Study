import { makeCanvas } from './canvas.js'

// the hand always pushes the mouse away, the plane climbs or dives
const W = 480
const H = 300

function canyon(ctx) {
  const air = ctx.createLinearGradient(0, 0, 0, H)
  air.addColorStop(0, '#5f9ccb')
  air.addColorStop(0.7, '#f0d9b4')
  ctx.fillStyle = air
  ctx.fillRect(0, 0, W, H)
  const wall = (side, near, top, color) => {
    const x = (value) => (side < 0 ? value : W - value)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x(0), top)
    for (let i = 0; i <= 5; i++) {
      ctx.lineTo(x((near * (i + 0.7)) / 6), top + ((H - top) * i) / 6 + 4)
      ctx.lineTo(x((near * (i + 1)) / 6), top + ((H - top) * (i + 0.8)) / 6)
    }
    ctx.lineTo(x(near), H)
    ctx.lineTo(x(0), H)
    ctx.fill()
  }
  wall(-1, 235, 92, '#d08c5c')
  wall(1, 235, 84, '#c98153')
  wall(-1, 170, 48, '#b5623c')
  wall(1, 160, 40, '#a95636')
  wall(-1, 88, 6, '#8f432d')
  wall(1, 80, 0, '#843c29')
  ctx.fillStyle = '#3f8d94'
  ctx.beginPath()
  ctx.moveTo(232, 236)
  ctx.lineTo(250, 236)
  ctx.lineTo(330, H)
  ctx.lineTo(160, H)
  ctx.fill()
}

function ring(ctx, x, y) {
  ctx.lineWidth = 9
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = i % 2 ? '#ffffff' : '#e0382e'
    ctx.beginPath()
    ctx.ellipse(x, y, 21, 40, 0, (i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2)
    ctx.stroke()
  }
}

// from the side, the nose to the right
function plane(ctx, x, y, turn) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(turn)
  ctx.fillStyle = '#b3262b'
  ctx.beginPath()
  ctx.moveTo(48, -11)
  ctx.lineTo(44, 12)
  ctx.lineTo(-52, 3)
  ctx.lineTo(-62, -28)
  ctx.lineTo(-44, -25)
  ctx.lineTo(-32, -8)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#5b3620'
  ctx.beginPath()
  ctx.arc(-9, -16, 8, 0, 7)
  ctx.fill()
  ctx.fillStyle = '#f2efe6'
  ctx.fillRect(-36, -14, 22, 5)
  ctx.fillStyle = '#efe3c6'
  ctx.beginPath()
  ctx.roundRect(-3, -38, 42, 6, 3)
  ctx.roundRect(-4, 9, 38, 6, 3)
  ctx.fill()
  ctx.fillStyle = '#6d4427'
  ctx.fillRect(3, -33, 3, 43)
  ctx.fillRect(29, -33, 3, 43)
  ctx.fillRect(51, -27, 4, 54)
  ctx.fillStyle = '#1d1d20'
  ctx.beginPath()
  ctx.arc(20, 27, 9, 0, 7)
  ctx.fill()
  ctx.restore()
}

function mouse(ctx, x, y, alpha) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = '#e8eaf0'
  ctx.beginPath()
  ctx.roundRect(x - 13, y - 21, 26, 42, 13)
  ctx.fill()
  ctx.fillStyle = '#3a4152'
  ctx.beginPath()
  ctx.roundRect(x - 2, y - 16, 4, 11, 2)
  ctx.fill()
  ctx.globalAlpha = 1
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  const way = level ? 1 : -1
  canyon(ctx)
  ring(ctx, 372, 148 + way * 72)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'
  ctx.lineWidth = 3
  ctx.setLineDash([9, 8])
  ctx.beginPath()
  ctx.moveTo(150, 148)
  ctx.quadraticCurveTo(255, 148, 372, 148 + way * 72)
  ctx.stroke()
  ctx.setLineDash([])
  plane(ctx, 238, 148 + way * 21, way * 0.42)

  // the pad in the corner, where nothing changes
  ctx.fillStyle = 'rgba(12, 14, 22, 0.85)'
  ctx.beginPath()
  ctx.roundRect(20, 146, 76, 136, 10)
  ctx.fill()
  mouse(ctx, 58, 250, 0.35)
  mouse(ctx, 58, 178, 1)
  ctx.strokeStyle = ctx.fillStyle = '#4fd1c5'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(58, 228)
  ctx.lineTo(58, 214)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(48, 215)
  ctx.lineTo(58, 202)
  ctx.lineTo(68, 215)
  ctx.fill()
  cache.set(level, canvas)
  return canvas
}

export function drawInvertY(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
