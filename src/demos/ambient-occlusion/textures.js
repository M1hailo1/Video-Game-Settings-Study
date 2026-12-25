import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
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

export function planks(count, lightness, seed) {
  const random = createRandom(seed)
  const texture = paint(1024, 1024, (ctx, w, h) => {
    const board = h / count
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = `hsl(${27 + random() * 6}, ${24 + random() * 10}%, ${lightness + random() * 9}%)`
      ctx.fillRect(0, i * board, w, board)
      for (let k = 0; k < 26; k++) {
        const y = (i + random()) * board
        const bend = (random() - 0.5) * 10
        ctx.strokeStyle = `rgba(52, 32, 18, ${0.05 + random() * 0.12})`
        ctx.lineWidth = 0.6 + random() * 1.6
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(w * 0.3, y + bend, w * 0.7, y - bend, w, y)
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(38, 23, 13, 0.75)'
      ctx.fillRect(0, i * board, w, 3)
      const joint = random() * w
      ctx.fillRect(joint, i * board, 3, board)
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

export function boxLabel(text) {
  return paint(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d2'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#3a3430'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let size = 104
    do {
      ctx.font = `700 ${size}px "Segoe Print", "Comic Sans MS", cursive`
      size -= 4
    } while (ctx.measureText(text).width > w - 48)
    ctx.fillText(text, w / 2, h / 2 + 6)
  })
}
