import { makeCanvas } from './canvas.js'

const STRENGTHS = [0, 26, 64]

function drawRoad(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65)
  sky.addColorStop(0, '#0d1220')
  sky.addColorStop(1, '#5b6577')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#c9ccd0'
  ctx.beginPath()
  ctx.arc(w * 0.72, h * 0.24, h * 0.09, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#10141c'
  ctx.beginPath()
  ctx.moveTo(0, h * 0.65)
  for (let i = 0; i <= 24; i++) {
    ctx.lineTo((w * i) / 24, h * (0.6 - 0.07 * Math.abs(Math.sin(i * 1.7))))
  }
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.fill()

  ctx.fillStyle = '#2b2e35'
  ctx.beginPath()
  ctx.moveTo(w * 0.47, h * 0.62)
  ctx.lineTo(w * 0.53, h * 0.62)
  ctx.lineTo(w * 0.9, h)
  ctx.lineTo(w * 0.1, h)
  ctx.fill()
  ctx.fillStyle = '#b9b4a2'
  for (const [y, size] of [
    [0.66, 0.02],
    [0.73, 0.04],
    [0.84, 0.07],
  ]) {
    ctx.fillRect(w * 0.5 - h * size * 0.12, h * y, h * size * 0.24, h * size)
  }
}

export function drawFilmGrain(ctx, w, h, level, dpr) {
  const strength = STRENGTHS[level]
  const layer = makeCanvas(w * dpr, h * dpr)
  const layerCtx = layer.getContext('2d')
  layerCtx.scale(dpr, dpr)
  drawRoad(layerCtx, w, h)

  if (strength) {
    const image = layerCtx.getImageData(0, 0, layer.width, layer.height)
    const { data } = image
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() * 2 - 1) * strength
      for (let c = 0; c < 3; c++) data[i + c] += noise
    }
    layerCtx.putImageData(image, 0, 0)
  }
  ctx.drawImage(layer, 0, 0, w, h)
}
