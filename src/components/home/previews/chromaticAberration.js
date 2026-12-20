import { makeCanvas } from './canvas.js'

function drawSign(ctx, w, h) {
  ctx.fillStyle = '#0b0d16'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#e9ecf5'
  ctx.lineWidth = h * 0.018
  for (let i = 0; i < 8; i++) {
    const x = w * (0.0425 + i * 0.12)
    ctx.strokeRect(x, h * 0.06, w * 0.075, h * 0.2)
    ctx.strokeRect(x, h * 0.74, w * 0.075, h * 0.2)
  }
  ctx.fillStyle = '#f4f1e8'
  ctx.fillRect(w * 0.04, h * 0.36, w * 0.92, h * 0.28)
  ctx.fillStyle = '#14161f'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold ${h * 0.19}px Arial, sans-serif`
  ctx.fillText('OPEN 24 HOURS', w / 2, h * 0.51, w * 0.86)
}

export function drawChromaticAberration(ctx, w, h, level, dpr) {
  if (level === 0) {
    drawSign(ctx, w, h)
    return
  }

  // each colour is drawn at a slightly different size, so they drift apart away from the centre
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  for (const [color, scale] of [
    ['#f00', 1.044],
    ['#0f0', 1.022],
    ['#00f', 1],
  ]) {
    const layer = makeCanvas(w * dpr, h * dpr)
    const layerCtx = layer.getContext('2d')
    layerCtx.scale(dpr, dpr)
    layerCtx.translate((w * (1 - scale)) / 2, (h * (1 - scale)) / 2)
    layerCtx.scale(scale, scale)
    drawSign(layerCtx, w, h)
    layerCtx.setTransform(1, 0, 0, 1, 0, 0)
    layerCtx.globalCompositeOperation = 'multiply'
    layerCtx.fillStyle = color
    layerCtx.fillRect(0, 0, layer.width, layer.height)
    ctx.drawImage(layer, 0, 0, w, h)
  }
  ctx.globalCompositeOperation = 'source-over'
}
