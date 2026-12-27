import { CanvasTexture, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

function paint(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export const sky = () =>
  paint(2048, 1024, (ctx, w, h) => {
    const random = createRandom(3)
    const air = ctx.createLinearGradient(0, 0, 0, h / 2)
    air.addColorStop(0, '#3f7fbd')
    air.addColorStop(0.6, '#86b7da')
    air.addColorStop(1, '#f3dcb8')
    ctx.fillStyle = air
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 26; i++) {
      const [x, y] = [random() * w, h * (0.24 + random() * 0.2)]
      const wide = 60 + random() * 130
      for (let k = 0; k < 16; k++) {
        const px = x + (random() - 0.5) * wide * 1.7
        const py = y - random() * wide * 0.16
        const radius = wide * (0.1 + random() * 0.15)
        for (const shift of [-w, 0, w]) {
          const puff = ctx.createRadialGradient(px + shift, py, 0, px + shift, py, radius)
          puff.addColorStop(0, 'rgba(255, 250, 240, 0.5)')
          puff.addColorStop(1, 'rgba(255, 250, 240, 0)')
          ctx.fillStyle = puff
          ctx.fillRect(px + shift - radius, py - radius, radius * 2, radius * 2)
        }
      }
    }
  })

// what is painted on top of the wing. Oluj was one of the first Serbian military planes
export const livery = () =>
  paint(2048, 256, (ctx, w, h) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#b3262b'
    ctx.font = '800 170px Georgia, serif'
    ctx.fillText('OLUJ', w / 2, h * 0.54)
    for (const x of [w * 0.14, w * 0.86]) {
      for (const [radius, color] of [
        [104, '#b3262b'],
        [74, '#22458c'],
        [42, '#ffffff'],
      ]) {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, h / 2, radius, 0, 7)
        ctx.fill()
      }
    }
  })

export const dial = (longHand) =>
  paint(256, 256, (ctx, w) => {
    const c = w / 2
    ctx.fillStyle = '#12161c'
    ctx.fillRect(0, 0, w, w)
    ctx.translate(c, c)
    ctx.strokeStyle = '#f0ead8'
    for (let i = 0; i < 30; i++) {
      ctx.lineWidth = i % 5 ? 2 : 6
      ctx.beginPath()
      ctx.moveTo(0, -112)
      ctx.lineTo(0, i % 5 ? -100 : -86)
      ctx.stroke()
      ctx.rotate(Math.PI / 15)
    }
    ctx.rotate(longHand)
    ctx.fillStyle = '#ffb454'
    ctx.fillRect(-4, -84, 8, 100)
    ctx.beginPath()
    ctx.arc(0, 0, 12, 0, 7)
    ctx.fill()
  })

export const propellerBlur = () =>
  paint(256, 256, (ctx, w) => {
    const c = w / 2
    const disc = ctx.createRadialGradient(c, c, 10, c, c, c)
    disc.addColorStop(0, 'rgba(60, 45, 35, 0.4)')
    disc.addColorStop(0.9, 'rgba(90, 75, 60, 0.12)')
    disc.addColorStop(0.97, 'rgba(240, 200, 90, 0.25)')
    disc.addColorStop(1, 'rgba(240, 200, 90, 0)')
    ctx.fillStyle = disc
    ctx.fillRect(0, 0, w, w)
  })
