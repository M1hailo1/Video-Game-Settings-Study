import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { random } from '../audio/synth.js'

function drawTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}

// one tile is 2 x 2 m
export function pavingTexture() {
  const texture = drawTexture(1024, 1024, (ctx, size) => {
    const next = random(17)
    ctx.fillStyle = '#4f4a48'
    ctx.fillRect(0, 0, size, size)
    const step = size / 8
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        const light = 40 + next() * 5 + ((row + column) % 2) * 6
        ctx.fillStyle = `hsl(28 12% ${light}%)`
        ctx.fillRect(column * step + 3, row * step + 3, step - 6, step - 6)
      }
    }
    for (let i = 0; i < 14000; i++) {
      ctx.fillStyle = next() < 0 ? 'rgba(0,0,0,0.14)' : 'rgba(255,245,230,0.1)'
      ctx.fillRect(Math.abs(next()) * size, Math.abs(next()) * size, 3, 3)
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(20, 20)
  return texture
}

// small letters on purpose: text is the first thing that falls apart in a low resolution
export function priceTexture() {
  return drawTexture(1024, 1024, (ctx, size) => {
    ctx.fillStyle = '#f6edd8'
    ctx.fillRect(0, 0, size, size)
    ctx.strokeStyle = '#a5322c'
    ctx.lineWidth = 18
    ctx.strokeRect(24, 24, size - 48, size - 48)
    ctx.fillStyle = '#a5322c'
    ctx.textAlign = 'center'
    ctx.font = '700 120px Georgia, serif'
    ctx.fillText('LUNA PARK', size / 2, 170)
    ctx.fillRect(90, 212, size - 180, 8)
    ctx.fillStyle = '#2b2320'
    const rows = [
      ['PANORAMA', '350'],
      ['CAROUSEL', '250'],
      ['AUTODROM', '400'],
      ['TORNADO', '450'],
      ['MINI TRAIN', '200'],
      ['SAFARI', '300'],
      ['POPCORN', '150'],
      ['LIMONADA', '180'],
    ]
    rows.forEach(([name, price], i) => {
      const y = 306 + i * 84
      ctx.font = '600 58px Arial, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(name, 90, y)
      ctx.textAlign = 'right'
      ctx.fillText(price, size - 90, y)
      ctx.fillRect(90, y + 22, size - 180, 3)
    })
  })
}

export function awningTexture() {
  const texture = drawTexture(512, 64, (ctx, width, height) => {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? '#f4ead6' : '#c23b34'
      ctx.fillRect((i * width) / 16, 0, width / 16, height)
    }
  })
  return texture
}
