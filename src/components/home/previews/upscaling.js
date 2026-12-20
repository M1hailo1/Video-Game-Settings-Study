import { makeCanvas } from './canvas.js'

const SCALES = [1, 1 / 1.5, 1 / 1.7, 1 / 2]
const CABINS = ['#e05a4b', '#4d9fd6', '#e8b23c', '#58b07f']
// pixels are drawn much larger than on a real screen, otherwise nobody would see them here
const ZOOM = 0.34
const SHIFTS = 4
const SPARE = 10 // px past the edges, so a shifted picture has no gaps

function drawScene(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#1d2448')
  sky.addColorStop(0.65, '#b4637a')
  sky.addColorStop(1, '#f0a667')
  ctx.fillStyle = sky
  ctx.fillRect(-SPARE, -SPARE, w + SPARE * 2, h + SPARE * 2)

  const x = w / 2
  const y = h * 0.47
  const radius = h * 0.35
  ctx.strokeStyle = '#eef1f6'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x - radius * 0.55, h * 0.9)
  ctx.lineTo(x, y)
  ctx.lineTo(x + radius * 0.55, h * 0.9)
  ctx.stroke()
  ctx.lineWidth = 2
  for (const size of [1, 0.86]) {
    ctx.beginPath()
    ctx.arc(x, y, radius * size, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
  }
  ctx.stroke()
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2
    ctx.fillStyle = CABINS[i % CABINS.length]
    ctx.beginPath()
    ctx.arc(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius + 5, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.fillStyle = '#241c2e'
  ctx.fillRect(-SPARE, h * 0.9, w + SPARE * 2, h * 0.1 + SPARE)
  ctx.strokeStyle = '#12101c'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let post = 4; post < w; post += 8) {
    ctx.moveTo(post, h * 0.8)
    ctx.lineTo(post, h * 0.92)
  }
  ctx.moveTo(0, h * 0.82)
  ctx.lineTo(w, h * 0.82)
  ctx.stroke()
}

export function drawUpscaling(ctx, w, h, level, dpr) {
  if (level === 0) {
    drawScene(ctx, w, h)
    return
  }
  const scale = SCALES[level]
  const small = makeCanvas(w * scale * ZOOM, h * scale * ZOOM)
  const smallCtx = small.getContext('2d')
  const size = [w / small.width, h / small.height]
  const drawSmall = (shiftX, shiftY) => {
    smallCtx.setTransform(1 / size[0], 0, 0, 1 / size[1], shiftX, shiftY)
    drawScene(smallCtx, w, h)
  }

  // right: the average of small pictures, each shifted by a part of a pixel
  const rebuilt = makeCanvas(w * dpr, h * dpr)
  const rebuiltCtx = rebuilt.getContext('2d')
  rebuiltCtx.scale(dpr, dpr)
  rebuiltCtx.imageSmoothingEnabled = false
  drawSmall(0, 0)
  rebuiltCtx.drawImage(small, 0, 0, w, h)
  for (let i = 0; i < SHIFTS * SHIFTS; i++) {
    const x = (i % SHIFTS) / SHIFTS - 0.5
    const y = Math.floor(i / SHIFTS) / SHIFTS - 0.5
    drawSmall(x, y)
    rebuiltCtx.globalAlpha = 1 / (i + 1)
    rebuiltCtx.drawImage(small, -x * size[0], -y * size[1], w, h)
  }

  // left: the pixels that were really drawn
  drawSmall(0, 0)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(small, 0, 0, w, h)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(
    rebuilt,
    rebuilt.width / 2,
    0,
    rebuilt.width / 2,
    rebuilt.height,
    w / 2,
    0,
    w / 2,
    h,
  )

  ctx.fillStyle = '#fff'
  ctx.fillRect(w / 2 - 1, 0, 2, h)
  const label = `${Math.round(scale * scale * 100)}%`
  ctx.font = '700 15px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const width = ctx.measureText(label).width
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)'
  ctx.fillRect(10, 10, width + 16, 26)
  ctx.fillStyle = '#fff'
  ctx.fillText(label, 18, 24)
}
