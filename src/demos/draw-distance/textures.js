import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'
import { forestAt, HALF, layered, riverX, SIZE, smooth, VILLAGE } from './valley.js'

const FINE = 2048
const COARSE = 768

function canvasOf(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  return canvas
}

const color = (hex) => {
  const value = new Color(hex).convertLinearToSRGB()
  return [value.r * 255, value.g * 255, value.b * 255]
}
const TONES = Object.fromEntries(
  Object.entries({
    grass: '#7f9a48',
    dry: '#a5a457',
    forest: '#3c5430',
    rock: '#8b8579',
    snow: '#eef2f5',
    sand: '#b9a67c',
  }).map(([name, hex]) => [name, color(hex)]),
)

function groundColors({ heightAt, slopeAt }) {
  return canvasOf(COARSE, (ctx, size) => {
    const image = ctx.createImageData(size, size)
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const [x, z] = [((i + 0.5) / size) * SIZE - HALF, ((j + 0.5) / size) * SIZE - HALF]
        const [height, slope] = [heightAt(x, z), slopeAt(x, z)]
        const patch = layered(x / 70, z / 70, 3)
        const blends = [
          [TONES.dry, smooth(0.35, 0.75, patch)],
          [TONES.forest, forestAt(x, z) * 0.85 * smooth(230, 170, height)],
          [TONES.rock, Math.max(smooth(0.75, 1.15, slope), smooth(185, 235, height + patch * 40))],
          [TONES.snow, smooth(255, 290, height + patch * 45) * smooth(1.6, 0.9, slope)],
          [TONES.sand, smooth(3.4, 1.2, height)],
        ]
        const at = (j * size + i) * 4
        for (let k = 0; k < 3; k++) {
          let value = TONES.grass[k]
          for (const [tone, amount] of blends) value += (tone[k] - value) * amount
          image.data[at + k] = value * (0.9 + patch * 0.2)
        }
        image.data[at + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
  })
}

const CROPS = {
  wheat: ['#d3b35c', '#bf9c48'],
  grass: ['#8fae52', '#7f9f49'],
  soil: ['#8a684a', '#77583e'],
  corn: ['#6f8c3a', '#5d7a32'],
}

function drawFields(ctx, fields) {
  for (const { x, z, crop, width, depth, turn } of fields) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(turn)
    ctx.fillStyle = CROPS[crop][0]
    ctx.fillRect(-width / 2, -depth / 2, width, depth)
    ctx.fillStyle = CROPS[crop][1]
    for (let v = -depth / 2; v < depth / 2; v += 4.2) ctx.fillRect(-width / 2, v, width, 1.9)
    ctx.restore()
  }
}

function drawRoads(ctx, roads) {
  ctx.lineJoin = ctx.lineCap = 'round'
  for (const [width, tone] of [
    [7, '#8d7a58'],
    [4.4, '#c3ae84'],
  ]) {
    ctx.strokeStyle = tone
    ctx.lineWidth = width
    for (const road of roads) {
      ctx.beginPath()
      road.forEach(([x, z]) => ctx.lineTo(x, z))
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#b8a47d'
  ctx.beginPath()
  ctx.arc(...VILLAGE, 17, 0, Math.PI * 2)
  ctx.fill()
}

let picture = null
// the whole valley from above, also used for the small map
export function getGroundPicture(valley) {
  picture ??= canvasOf(FINE, (ctx, size) => {
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(groundColors(valley), 0, 0, size, size)
    ctx.scale(size / SIZE, size / SIZE)
    ctx.translate(HALF, HALF)
    drawFields(ctx, valley.fields)
    drawRoads(ctx, valley.roads)
  })
  return picture
}

export function getMapPicture(valley, size) {
  return canvasOf(size, (ctx) => {
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(getGroundPicture(valley), 0, 0, size, size)
    ctx.scale(size / SIZE, size / SIZE)
    ctx.translate(HALF, HALF)
    ctx.strokeStyle = '#4d86a6'
    ctx.lineWidth = 34
    ctx.beginPath()
    for (let z = -HALF; z <= HALF; z += 20) ctx.lineTo(riverX(z), z)
    ctx.stroke()
  })
}

export function groundTexture(valley) {
  const texture = new CanvasTexture(getGroundPicture(valley))
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.flipY = false
  return texture
}

// woven branches, for the basket
export function wickerTexture() {
  const texture = new CanvasTexture(
    canvasOf(256, (ctx, size) => {
      ctx.fillStyle = '#3b2512'
      ctx.fillRect(0, 0, size, size)
      for (let row = 0; row < 8; row++) {
        for (let i = 0; i < 8; i++) {
          const over = (row + i) % 2
          const light = ctx.createLinearGradient(0, row * 32, 0, row * 32 + 32)
          light.addColorStop(0, over ? '#d6a463' : '#8f6233')
          light.addColorStop(1, over ? '#94652f' : '#5a3a1b')
          ctx.fillStyle = light
          ctx.beginPath()
          ctx.roundRect(i * 32 + (over ? -3 : 3), row * 32 + 2, over ? 38 : 26, 28, 9)
          ctx.fill()
        }
      }
    }),
  )
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

// repeated many times over the ground, so it doesn't look smeared up close
export function grainTexture() {
  const texture = new CanvasTexture(
    canvasOf(256, (ctx, size) => {
      const random = createRandom(12)
      ctx.fillStyle = '#808080'
      ctx.fillRect(0, 0, size, size)
      for (let i = 0; i < 9000; i++) {
        const shade = random() < 0.5 ? 0 : 255
        ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${random() * 0.2})`
        const wide = 1 + random() * 3
        ctx.fillRect(random() * size, random() * size, wide, wide)
      }
    }),
  )
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}
