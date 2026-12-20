import { makeCanvas } from './canvas.js'

const GAMMAS = [0.55, 1, 2]

function drawCave(ctx, w, h) {
  ctx.fillStyle = '#15120f'
  ctx.fillRect(0, 0, w, h)

  // the way out, in the middle of the dark
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, h * 0.7)
  glow.addColorStop(0, 'rgba(150,140,120,0.75)')
  glow.addColorStop(0.45, 'rgba(90,80,68,0.35)')
  glow.addColorStop(1, 'rgba(40,34,30,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#dbe7ee'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.5, h * 0.17, h * 0.24, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#a9c295'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.5, h * 0.17, h * 0.24, 0, 0.35, Math.PI - 0.35)
  ctx.fill()

  ctx.fillStyle = '#0b0a09'
  for (let i = 0; i < 11; i++) {
    const x = (w * (i + 0.5)) / 11
    const length = h * (0.1 + 0.12 * Math.abs(Math.sin(i * 2.1)))
    ctx.beginPath()
    ctx.moveTo(x - w * 0.04, 0)
    ctx.lineTo(x + w * 0.04, 0)
    ctx.lineTo(x, length)
    ctx.fill()
  }

  // two figures waiting in the shadow
  for (const [x, scale] of [
    [0.17, 1.15],
    [0.81, 1],
  ]) {
    const size = h * 0.5 * scale
    const bottom = h * 0.92
    ctx.fillStyle = '#2b2530'
    ctx.beginPath()
    ctx.roundRect(w * x - size * 0.19, bottom - size * 0.64, size * 0.38, size * 0.64, size * 0.1)
    ctx.arc(w * x, bottom - size * 0.77, size * 0.12, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#3a3840'
    ctx.beginPath()
    ctx.arc(w * x, bottom - size * 0.81, size * 0.14, Math.PI, 0)
    ctx.rect(w * x - size * 0.21, bottom - size * 0.82, size * 0.42, size * 0.035)
    ctx.fill()
    ctx.fillStyle = '#4a2620'
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.arc(w * x + side * size * 0.035, bottom - size * 0.745, size * 0.018, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

export function drawBrightness(ctx, w, h, level, dpr) {
  const layer = makeCanvas(w * dpr, h * dpr)
  const layerCtx = layer.getContext('2d')
  layerCtx.scale(dpr, dpr)
  drawCave(layerCtx, w, h)

  const image = layerCtx.getImageData(0, 0, layer.width, layer.height)
  const { data } = image
  const table = Array.from({ length: 256 }, (_, i) => 255 * (i / 255) ** (1 / GAMMAS[level]))
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) data[i + c] = table[data[i + c]]
  }
  layerCtx.putImageData(image, 0, 0)
  ctx.drawImage(layer, 0, 0, w, h)
}
