import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

export function paint(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function wallTexture() {
  const random = createRandom(8)
  return paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5d6468'
    ctx.fillRect(0, 0, w, h)
    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 2; y++) {
        const light = 34 + random() * 9
        ctx.fillStyle = `hsl(200, 7%, ${light}%)`
        ctx.fillRect(x * 256 + 6, y * 256 + 6, 244, 244)
        ctx.fillStyle = `hsl(200, 7%, ${light - 9}%)`
        if (random() < 0.5)
          for (let i = 0; i < 6; i++) ctx.fillRect(x * 256 + 50, y * 256 + 70 + i * 20, 156, 9)
        for (const [bx, by] of [
          [18, 18],
          [232, 18],
          [18, 232],
          [232, 232],
        ]) {
          ctx.beginPath()
          ctx.arc(x * 256 + bx, y * 256 + by, 5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(${random() < 0.5 ? '98, 58, 34' : '20, 22, 24'}, ${random() * 0.16})`
      ctx.fillRect(random() * w, random() * h, 3 + random() * 14, 40 + random() * 190)
    }
  })
}

export function floorTexture() {
  const texture = paint(256, 256, (ctx, w) => {
    ctx.fillStyle = '#4c5256'
    ctx.fillRect(0, 0, w, w)
    ctx.fillStyle = '#1d2124'
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 4; x++) ctx.fillRect(x * 64 + 8 + (y % 2) * 8, y * 32 + 8, 40, 14)
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(3, 4)
  return texture
}

// a message smeared on the wall by someone who played here before
export function graffiti(lines) {
  const random = createRandom(5)
  return paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b3281e'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      let size = 190
      do {
        ctx.font = `700 ${size}px "Segoe Print", "Comic Sans MS", cursive`
        size -= 6
      } while (ctx.measureText(line).width > w - 80)
      const y = h * (0.28 + i * 0.42)
      ctx.fillText(line, w / 2, y)
      const half = ctx.measureText(line).width / 2
      for (let k = 0; k < 9; k++) {
        ctx.fillRect(w / 2 + (random() * 2 - 1) * half, y, 3 + random() * 5, 50 + random() * 80)
      }
    })
  })
}

export function doorSign(text) {
  return paint(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#1c1408'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ffc35c'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '700 96px "Segoe UI", sans-serif'
    ctx.fillText(text, w / 2, h / 2 + 4, w - 60)
  })
}
