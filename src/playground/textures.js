import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearMipmapNearestFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { createRandom } from '../demos/difficulty/fight.js'

export const TEXTURE_SIZES = [64, 256, 512, 1024]
const FULL = 1024

function canvasOf(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  return canvas
}

const grey = (value, alpha) => `rgba(${value}, ${value}, ${value}, ${alpha})`

function speckle(ctx, random, count, largest, alpha) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = grey(random() < 0.55 ? 0 : 255, random() * alpha)
    const size = 1 + random() * largest
    ctx.fillRect(random() * FULL, random() * FULL, size, size)
  }
}

function boards(ctx, random, count, colors, gap) {
  const height = FULL / count
  for (let row = 0; row < count; row++) {
    const y = row * height
    ctx.fillStyle = colors[Math.floor(random() * colors.length)]
    ctx.fillRect(0, y, FULL, height)
    for (let i = 0; i < 46; i++) {
      const at = y + random() * height
      ctx.strokeStyle = grey(random() < 0.7 ? 20 : 230, 0.05 + random() * 0.13)
      ctx.lineWidth = 0.6 + random() * 2
      ctx.beginPath()
      ctx.moveTo(0, at)
      const [a, b] = [at + (random() - 0.5) * 12, at + (random() - 0.5) * 12]
      ctx.bezierCurveTo(FULL / 3, a, (FULL * 2) / 3, b, FULL, at)
      ctx.stroke()
    }
    if (random() < 0.6) {
      const [x, middle] = [random() * FULL, y + height / 2]
      for (let ring = 5; ring > 0; ring--) {
        ctx.strokeStyle = grey(25, 0.3)
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.ellipse(x, middle, ring * 5, ring * 2.6, 0, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
    ctx.fillStyle = 'rgba(12, 8, 5, 0.85)'
    ctx.fillRect(0, y, FULL, gap)
    ctx.fillStyle = 'rgba(255, 240, 215, 0.16)'
    ctx.fillRect(0, y + gap, FULL, 3)
  }
}

const PICTURES = {
  dock: (ctx, random) => {
    boards(ctx, random, 8, ['#8a7760', '#7d6a55', '#96836b', '#74624e'], 9)
    for (let row = 0; row < 8; row++) {
      for (const x of [70, FULL - 70]) {
        ctx.fillStyle = '#2c2621'
        ctx.beginPath()
        ctx.arc(x, (row + 0.5) * 128 + 4, 7, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    speckle(ctx, random, 5000, 2, 0.12)
  },
  logs: (ctx, random) => {
    boards(ctx, random, 6, ['#7a5232', '#6d472b', '#865c39'], 5)
    for (let row = 0; row < 6; row++) {
      const [y, height] = [(row * FULL) / 6, FULL / 6]
      const round = ctx.createLinearGradient(0, y, 0, y + height)
      round.addColorStop(0, 'rgba(0, 0, 0, 0.62)')
      round.addColorStop(0.3, 'rgba(255, 225, 180, 0.2)')
      round.addColorStop(1, 'rgba(0, 0, 0, 0.66)')
      ctx.fillStyle = round
      ctx.fillRect(0, y, FULL, height)
    }
  },
  roof: (ctx, random) => {
    ctx.fillStyle = '#3a2a20'
    ctx.fillRect(0, 0, FULL, FULL)
    for (let row = 0; row < 8; row++) {
      for (let i = -1; i < 8; i++) {
        const shade = 74 + random() * 42
        ctx.fillStyle = `rgb(${shade * 1.15}, ${shade * 0.86}, ${shade * 0.66})`
        const x = (i + (row % 2) / 2) * 128
        ctx.fillRect(x + 4, row * 128 + 6, 120, 118)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
        ctx.fillRect(x + 4, row * 128 + 104, 120, 20)
      }
    }
    speckle(ctx, random, 9000, 3, 0.16)
  },
  stone: (ctx, random) => {
    ctx.fillStyle = '#5b554d'
    ctx.fillRect(0, 0, FULL, FULL)
    for (let row = 0; row < 8; row++) {
      for (let i = -1; i < 5; i++) {
        const shade = 128 + random() * 58
        ctx.fillStyle = `rgb(${shade}, ${shade * 0.95}, ${shade * 0.86})`
        ctx.beginPath()
        ctx.roundRect((i + (row % 2) / 2) * 204.8 + 5, row * 128 + 5, 195, 118, 16)
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 250, 235, 0.25)'
        ctx.lineWidth = 4
        ctx.stroke()
      }
    }
    speckle(ctx, random, 16000, 4, 0.17)
  },
  // multiplied with the colors of the ground
  ground: (ctx, random) => {
    ctx.fillStyle = '#c4c4c4'
    ctx.fillRect(0, 0, FULL, FULL)
    speckle(ctx, random, 15000, 7, 0.2)
    ctx.lineWidth = 2
    for (let i = 0; i < 9000; i++) {
      const [x, y, turn] = [random() * FULL, random() * FULL, random() * Math.PI * 2]
      ctx.strokeStyle = grey(random() < 0.5 ? 40 : 255, 0.1 + random() * 0.25)
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(turn) * 16, y + Math.sin(turn) * 16)
      ctx.stroke()
    }
  },
}

export const TEXTURE_NAMES = Object.keys(PICTURES)
const pictures = {}
const pictureOf = (name) =>
  (pictures[name] ??= canvasOf(FULL, (ctx) => PICTURES[name](ctx, createRandom(name.length * 7))))

export function setFilter(texture, level) {
  texture.minFilter = level === 0 ? LinearMipmapNearestFilter : LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = [1, 1, 4, 16][level]
  texture.needsUpdate = true
}

export function createTexture(name, quality, filter) {
  const size = TEXTURE_SIZES[quality]
  const small = canvasOf(size, (ctx) => {
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(pictureOf(name), 0, 0, size, size)
  })
  const texture = new CanvasTexture(small)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  setFilter(texture, filter)
  return texture
}

// four bytes per texel, and the smaller copies add a third
export const textureMegabytes = (quality) =>
  (TEXTURE_NAMES.length * TEXTURE_SIZES[quality] ** 2 * 4 * (4 / 3)) / 1024 ** 2
