import { LEVEL_COLORS } from './lod.js'
import { getMapPicture } from './textures.js'
import { HALF, KINDS, SIZE } from './valley.js'

const PIXELS = 400
let picture = null

const colors = LEVEL_COLORS.map((hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)))

// every drawn object is one dot in the color of its version
export function drawMap(canvas, valley, { eye, direction, distance, halfView }) {
  picture ??= getMapPicture(valley, PIXELS).getContext('2d').getImageData(0, 0, PIXELS, PIXELS)
  if (canvas.width !== PIXELS) canvas.width = canvas.height = PIXELS
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(PIXELS, PIXELS)
  for (let i = 0; i < picture.data.length; i += 4) {
    for (let k = 0; k < 3; k++) image.data[i + k] = picture.data[i + k] * 0.6
    image.data[i + 3] = 255
  }
  const scale = PIXELS / SIZE
  for (const kind of KINDS) {
    const { data, drawn, count } = valley.objects[kind]
    const wide = kind === 'castle' ? 8 : kind === 'house' ? 3 : 2
    for (let i = 0; i < count; i++) {
      if (!drawn[i]) continue
      const color = colors[drawn[i] - 1]
      const x = Math.floor((data[i * 6] + HALF) * scale - wide / 2)
      const y = Math.floor((data[i * 6 + 2] + HALF) * scale - wide / 2)
      for (let j = 0; j < wide * wide; j++) {
        const at = ((y + Math.floor(j / wide)) * PIXELS + x + (j % wide)) * 4
        for (let k = 0; k < 3; k++) image.data[at + k] = color[k]
      }
    }
  }
  ctx.putImageData(image, 0, 0)

  const [x, y] = [(eye[0] + HALF) * scale, (eye[2] + HALF) * scale]
  const ahead = Math.atan2(direction[2], direction[0])
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.beginPath()
  ctx.arc(x, y, distance * scale, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x, y, distance * scale, ahead - halfView, ahead + halfView)
  ctx.closePath()
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(x, y, 7, 0, Math.PI * 2)
  ctx.fill()
}
