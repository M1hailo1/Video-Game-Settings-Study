import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function drawTexture(width, height, repeat, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  texture.wrapS = texture.wrapT = RepeatWrapping
  if (repeat) texture.repeat.set(...repeat)
  return texture
}

const random = (seed) => {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

function speckle(ctx, width, height, colors, count, size) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[i % colors.length]
    ctx.fillRect(random(i) * width, random(i + 0.5) * height, size, size * (1 + random(i + 0.3)))
  }
}

export const asphaltTexture = (repeat) =>
  drawTexture(512, 512, repeat, (ctx, w, h) => {
    ctx.fillStyle = '#565a63'
    ctx.fillRect(0, 0, w, h)
    speckle(ctx, w, h, ['#4a4e56', '#646872', '#50545c', '#6d717b'], 5000, 4)
  })

export const grassTexture = (repeat) =>
  drawTexture(512, 512, repeat, (ctx, w, h) => {
    ctx.fillStyle = '#7d9a4e'
    ctx.fillRect(0, 0, w, h)
    speckle(ctx, w, h, ['#6d8a42', '#8eab5c', '#74924a', '#a3b567'], 4000, 7)
  })

export const signTexture = () =>
  drawTexture(1024, 256, null, (ctx, w, h) => {
    ctx.fillStyle = '#1d5fa8'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 10
    ctx.strokeRect(14, 14, w - 28, h - 28)
    ctx.fillStyle = '#fff'
    ctx.font = '700 92px system-ui, sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillText('SETTINGS LAB', 60, h / 2)
    ctx.textAlign = 'right'
    ctx.fillText('60', w - 60, h / 2)
  })

export const truckTexture = () =>
  drawTexture(1024, 256, null, (ctx, w, h) => {
    ctx.fillStyle = '#eef0f2'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d9482f'
    for (let x = -h; x < w; x += 170) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + 60, h)
      ctx.lineTo(x + 60 + h, 0)
      ctx.lineTo(x + h, 0)
      ctx.fill()
    }
  })
