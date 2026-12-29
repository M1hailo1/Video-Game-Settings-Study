import { makeCanvas } from './canvas.js'

const SCALES = [0.25, 0.5, 0.75, 1]

function drawScene(ctx, w, h) {
  const floor = h * 0.74
  ctx.fillStyle = '#d9dde0'
  ctx.fillRect(0, 0, w, floor)
  ctx.fillStyle = '#eceef0'
  ctx.fillRect(0, floor, w, h - floor)

  // panels of the test chamber
  ctx.strokeStyle = '#3a4046'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 1; i < 8; i++) {
    ctx.moveTo((w * i) / 8, 0)
    ctx.lineTo((w * i) / 8, floor)
    ctx.moveTo((w * i) / 8, floor)
    ctx.lineTo(w / 2 + (i - 4) * w * 0.2, h)
  }
  for (const y of [0.24, 0.49, 0.74]) {
    ctx.moveTo(0, h * y)
    ctx.lineTo(w, h * y)
  }
  ctx.stroke()

  // thin cables are the first detail to go
  ctx.strokeStyle = '#1c1f22'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(0, h * (0.03 + i * 0.03))
    ctx.quadraticCurveTo(w * 0.5, h * (0.2 + i * 0.05), w, h * (0.05 + i * 0.02))
    ctx.stroke()
  }

  for (const [x, color, glow] of [
    [0.17, '#1f8cff', '#9fd0ff'],
    [0.83, '#ff8a1c', '#ffd9a8'],
  ]) {
    ctx.fillStyle = '#5a6067'
    ctx.beginPath()
    ctx.ellipse(w * x, h * 0.5, h * 0.12, h * 0.22, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = h * 0.035
    ctx.strokeStyle = color
    ctx.stroke()
    ctx.lineWidth = h * 0.01
    ctx.strokeStyle = glow
    ctx.stroke()
  }

  ctx.strokeStyle = '#ff2418'
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(0, h * 0.68)
  ctx.lineTo(w * 0.17, h * 0.56)
  ctx.moveTo(w * 0.83, h * 0.56)
  ctx.lineTo(0, h * 0.62)
  ctx.stroke()

  const bx = w * 0.38
  const by = h * 0.18
  const bw = w * 0.24
  const bh = h * 0.44
  ctx.fillStyle = '#6c747c'
  ctx.fillRect(bx + bw * 0.42, by + bh, 4, h * 0.2)
  ctx.fillRect(bx + bw * 0.58 - 4, by + bh, 4, h * 0.2)
  ctx.fillStyle = '#23272b'
  ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8)
  ctx.fillStyle = '#f4f1ea'
  ctx.fillRect(bx, by, bw, bh)

  ctx.fillStyle = '#111'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P']
  let y = by + bh * 0.16
  rows.forEach((row, i) => {
    const size = bh * 0.2 * 0.7 ** i
    ctx.font = `bold ${size}px sans-serif`
    ctx.fillText(row, bx + bw / 2, y)
    y += size * 1.25 + 2
  })
}

export function drawResolution(ctx, w, h, level, dpr) {
  const scale = SCALES[level]
  if (scale === 1) {
    drawScene(ctx, w, h)
    return
  }
  const small = makeCanvas(w * dpr * scale, h * dpr * scale)
  const smallCtx = small.getContext('2d')
  smallCtx.scale(small.width / w, small.height / h)
  drawScene(smallCtx, w, h)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(small, 0, 0, w, h)
}
