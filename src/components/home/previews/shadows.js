import { makeCanvas } from './canvas.js'

// shadow map width in texels; ultra also blurs with PCF
const MAP_SIZES = [32, 64, 128, 256]

function drawShadowShapes(ctx, w, h) {
  const base = h * 0.74
  ctx.beginPath()
  ctx.moveTo(w * 0.3, base)
  ctx.lineTo(w * 0.4, base)
  ctx.lineTo(w * 0.72, base + h * 0.2)
  ctx.lineTo(w * 0.6, base + h * 0.2)
  ctx.closePath()
  ctx.fill()

  ctx.beginPath()
  ctx.ellipse(w * 0.8, h * 0.8, h * 0.13, h * 0.045, 0.25, 0, Math.PI * 2)
  ctx.fill()
}

function drawShadows(ctx, w, h, level) {
  const mapWidth = MAP_SIZES[level]
  const map = makeCanvas(mapWidth, (mapWidth * h) / w)
  const mapCtx = map.getContext('2d')
  mapCtx.scale(map.width / w, map.height / h)
  mapCtx.fillStyle = '#000'
  drawShadowShapes(mapCtx, w, h)

  const layer = makeCanvas(w, h)
  const layerCtx = layer.getContext('2d')
  const ultra = level === MAP_SIZES.length - 1
  layerCtx.imageSmoothingEnabled = ultra
  if (ultra) {
    // percentage-closer filtering: average several shifted lookups
    layerCtx.globalCompositeOperation = 'lighter'
    layerCtx.globalAlpha = 1 / 9
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        layerCtx.drawImage(map, dx * 2.5, dy * 2.5, w, h)
      }
    }
  } else {
    layerCtx.drawImage(map, 0, 0, w, h)
  }

  ctx.globalAlpha = 0.6
  ctx.drawImage(layer, 0, 0)
  ctx.globalAlpha = 1
}

export function drawShadowQuality(ctx, w, h, level) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45)
  sky.addColorStop(0, '#1c2235')
  sky.addColorStop(1, '#3a4566')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h * 0.45)
  const ground = ctx.createLinearGradient(0, h * 0.45, 0, h)
  ground.addColorStop(0, '#7d86a3')
  ground.addColorStop(1, '#b8bfd3')
  ctx.fillStyle = ground
  ctx.fillRect(0, h * 0.45, w, h * 0.55)

  drawShadows(ctx, w, h, level)

  const base = h * 0.74
  ctx.fillStyle = '#e4e7ef'
  ctx.fillRect(w * 0.3, h * 0.26, w * 0.1, base - h * 0.26)
  ctx.fillStyle = '#9aa2bb'
  ctx.fillRect(w * 0.4, h * 0.26, w * 0.025, base - h * 0.26)
  ctx.fillStyle = '#f4f6fa'
  ctx.fillRect(w * 0.3, h * 0.24, w * 0.125, h * 0.02)

  const r = h * 0.11
  const sphere = ctx.createRadialGradient(
    w * 0.73 - r * 0.4,
    base - r * 1.4,
    r * 0.1,
    w * 0.73,
    base - r,
    r,
  )
  sphere.addColorStop(0, '#ffffff')
  sphere.addColorStop(1, '#7f88a6')
  ctx.fillStyle = sphere
  ctx.beginPath()
  ctx.arc(w * 0.73, base - r, r, 0, Math.PI * 2)
  ctx.fill()
}
