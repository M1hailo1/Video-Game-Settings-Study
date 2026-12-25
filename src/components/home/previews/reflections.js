import { makeCanvas } from './canvas.js'

const W = 380
const H = 240
const ROAD = 128 // where the street meets its reflection

function building(ctx, x, top, width, color, lit) {
  ctx.fillStyle = color
  ctx.fillRect(x, top, width, ROAD - top)
  for (let y = top + 10, i = 0; y < ROAD - 14; y += 18, i++) {
    for (let k = 0; k < Math.floor(width / 18); k++) {
      ctx.fillStyle = (i * 3 + k * 5 + lit) % 4 ? '#39424f' : '#f6c069'
      ctx.fillRect(x + 6 + k * 18, y, 8, 11)
    }
  }
}

function hero(ctx) {
  ctx.strokeStyle = '#f2f2f2'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(196, -10)
  ctx.lineTo(196, 34)
  ctx.stroke()
  ctx.lineCap = ctx.lineJoin = 'round'
  const line = (color, width, ...points) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.stroke()
  }
  for (const side of [-1, 1]) {
    line('#2450a4', 9, [196 + side * 4, 62], [196 + side * 24, 47], [196 + side * 11, 38])
    line('#c71f26', 8, [196 + side * 14, 40], [196 + side * 3, 32])
    line('#2450a4', 6, [196 + side * 9, 82], [196 + side * 18, 68], [196 + side * 4, 54])
  }
  line('#c71f26', 16, [196, 64], [196, 82])
  ctx.fillStyle = '#c71f26'
  ctx.beginPath()
  ctx.ellipse(196, 103, 9, 11, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(196 + side * 4, 104, 2.6, 4, side * 0.4, 0, Math.PI * 2)
    ctx.fill()
  }
}

function street(withHero) {
  const canvas = makeCanvas(W, ROAD)
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, ROAD)
  sky.addColorStop(0, '#6f9bd0')
  sky.addColorStop(1, '#f5cda8')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, ROAD)
  building(ctx, 150, 62, 36, '#b9b3b2', 1)
  building(ctx, 206, 48, 36, '#a9b0ba', 2)
  building(ctx, 0, 4, 78, '#a65a46', 0)
  building(ctx, 78, 30, 60, '#c49a78', 1)
  building(ctx, 254, 22, 56, '#b5705c', 3)
  building(ctx, 310, 0, 70, '#bda68c', 2)
  ctx.fillStyle = '#f2b417'
  ctx.beginPath()
  ctx.roundRect(84, 102, 68, 18, 6)
  ctx.roundRect(98, 88, 38, 18, 6)
  ctx.fill()
  ctx.fillStyle = '#2b3640'
  ctx.fillRect(103, 92, 28, 9)
  ctx.fillStyle = '#1d1e20'
  for (const x of [99, 137]) {
    ctx.beginPath()
    ctx.arc(x, 120, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  if (withHero) hero(ctx)
  return canvas
}

// off, a picture taken in advance (no hero, out of place), the screen only, the whole street
function reflect(ctx, level) {
  const flip = (picture, shift, stretch) => {
    ctx.save()
    ctx.translate(shift, ROAD)
    ctx.scale(1, -stretch)
    ctx.drawImage(picture, -20, -ROAD, W + 40, ROAD)
    ctx.restore()
  }
  if (level === 0) return
  ctx.globalAlpha = 0.85
  if (level < 3) {
    const small = makeCanvas(W / 5, ROAD / 5)
    small.getContext('2d').drawImage(street(false), 0, 0, small.width, small.height)
    flip(small, 16, 0.9)
  }
  if (level === 2) {
    // the top of the street is outside the picture, so the reflection stops there
    ctx.beginPath()
    ctx.rect(0, ROAD, W, 62)
    ctx.clip()
  }
  if (level > 1) {
    ctx.save()
    ctx.translate(0, ROAD)
    ctx.scale(1, -0.86)
    ctx.drawImage(street(true), 0, -ROAD)
    ctx.restore()
  }
}

const cache = new Map()
function picture(level) {
  if (cache.has(level)) return cache.get(level)
  const canvas = makeCanvas(W, H)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(street(true), 0, 0)
  ctx.fillStyle = '#74747a'
  ctx.fillRect(0, ROAD, W, H - ROAD)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(24, 142)
  ctx.bezierCurveTo(90, 126, 300, 126, 352, 144)
  ctx.bezierCurveTo(396, 166, 356, 218, 292, 226)
  ctx.bezierCurveTo(210, 240, 110, 236, 62, 218)
  ctx.bezierCurveTo(4, 200, -10, 156, 24, 142)
  ctx.clip()
  ctx.fillStyle = '#2b2c31'
  ctx.fillRect(0, ROAD, W, H - ROAD)
  reflect(ctx, level)
  ctx.restore()
  cache.set(level, canvas)
  return canvas
}

export function drawReflections(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(picture(level), (w - W * scale) / 2, (h - H * scale) / 2, W * scale, H * scale)
}
