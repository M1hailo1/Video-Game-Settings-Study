import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

function paint(width, height, draw, repeat = false) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

// light stones on white, the color of the surface comes from the road itself
export const stones = () =>
  paint(
    512,
    512,
    (ctx, w, h) => {
      const random = createRandom(19)
      ctx.fillStyle = '#d6d6d6'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 9000; i++) {
        const shade = 120 + random() * 135
        ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.55)`
        ctx.beginPath()
        ctx.ellipse(
          random() * w,
          random() * h,
          1 + random() * 3,
          1 + random() * 2,
          random() * 3,
          0,
          7,
        )
        ctx.fill()
      }
    },
    true,
  )

export const plate = () =>
  paint(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#f4f4ef'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = ctx.fillStyle = '#15161a'
    ctx.lineWidth = 5
    ctx.strokeRect(3, 3, w - 6, h - 6)
    ctx.font = '700 44px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('KG 045-YU', w / 2, h * 0.54)
  })

export const puff = () =>
  paint(64, 64, (ctx, w) => {
    const c = w / 2
    const soft = ctx.createRadialGradient(c, c, 0, c, c, c)
    soft.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = soft
    ctx.fillRect(0, 0, w, w)
  })
