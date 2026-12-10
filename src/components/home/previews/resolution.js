import { makeCanvas } from './canvas.js'

const SCALES = [0.25, 0.5, 0.75, 1]

function drawScene(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7)
  sky.addColorStop(0, '#1b2a4a')
  sky.addColorStop(1, '#e9a46a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#ffe2b0'
  ctx.beginPath()
  ctx.arc(w * 0.78, h * 0.56, h * 0.08, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#3a2c4a'
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x += 8) {
    ctx.lineTo(x, h * 0.62 + Math.sin(x * 0.02) * h * 0.04 + Math.sin(x * 0.05) * h * 0.015)
  }
  ctx.lineTo(w, h)
  ctx.fill()

  ctx.fillStyle = '#1a1626'
  ctx.fillRect(0, h * 0.74, w, h * 0.26)

  // chain-link fence: thin crossing lines are the first detail to turn to mush
  ctx.strokeStyle = 'rgba(190, 200, 220, 0.45)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = -h; x < w + h; x += 7) {
    ctx.moveTo(x, h * 0.66)
    ctx.lineTo(x + h * 0.14, h * 0.8)
    ctx.moveTo(x + h * 0.14, h * 0.66)
    ctx.lineTo(x, h * 0.8)
  }
  ctx.stroke()

  ctx.fillStyle = '#2b1d14'
  ctx.fillRect(w * 0.12, h * 0.18, 5, h * 0.62)
  ctx.fillRect(w * 0.12 - 18, h * 0.2, 41, 4)
  ctx.strokeStyle = '#120e18'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 3; i++) {
    const y = h * 0.2 + i * 3
    ctx.beginPath()
    ctx.moveTo(w * 0.12 - 16 + i * 16, y)
    ctx.quadraticCurveTo(w * 0.55, y + h * 0.14, w + 10, y - h * 0.04)
    ctx.stroke()
  }

  const bx = w * 0.38
  const by = h * 0.18
  const bw = w * 0.24
  const bh = h * 0.44
  ctx.fillStyle = '#16131d'
  ctx.fillRect(bx + bw * 0.15, by + bh, 4, h * 0.2)
  ctx.fillRect(bx + bw * 0.85 - 4, by + bh, 4, h * 0.2)
  ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8)
  ctx.fillStyle = '#e8e4dc'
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
