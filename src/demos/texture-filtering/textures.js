import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearMipmapNearestFilter,
  NearestFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'

const SIZE = 1024
export const ROAD_WIDTH = 24
export const ROAD_LENGTH = 600

// one colour per mip level, the last one repeats for the tiny levels
export const MIP_COLORS = [
  '#ff3b3b',
  '#ff9f1a',
  '#ffe11a',
  '#4cd964',
  '#1ac8ff',
  '#3b6bff',
  '#a64dff',
  '#ff4dc4',
]

// seeded, so the asphalt looks the same on both compare canvases
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function speckle(ctx, count, colors, maxSize, seed) {
  const rand = random(seed)
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)]
    const size = 1 + rand() * maxSize
    ctx.fillRect(rand() * SIZE, rand() * SIZE, size, size)
  }
}

// a 24 × 24 m piece of a four-lane road
function drawRoad(ctx) {
  const m = SIZE / 24
  ctx.fillStyle = '#3b3e44'
  ctx.fillRect(0, 0, SIZE, SIZE)
  speckle(ctx, 60000, ['#2e3136', '#4a4e55', '#55595f'], 1.5, 7)

  ctx.fillStyle = '#6b6a62'
  ctx.fillRect(0, 0, 1.2 * m, SIZE)
  ctx.fillRect(SIZE - 1.2 * m, 0, 1.2 * m, SIZE)

  ctx.fillStyle = '#eeeeea'
  ctx.fillRect(1.4 * m, 0, 0.25 * m, SIZE)
  ctx.fillRect(SIZE - 1.65 * m, 0, 0.25 * m, SIZE)
  ctx.fillStyle = '#f2c230'
  ctx.fillRect(11.75 * m, 0, 0.2 * m, SIZE)
  ctx.fillRect(12.05 * m, 0, 0.2 * m, SIZE)

  ctx.fillStyle = '#eeeeea'
  for (const x of [6.6, 17.3]) {
    for (const y of [2, 14]) ctx.fillRect(x * m, y * m, 0.18 * m, 6 * m)
  }

  // road text is painted long and narrow so drivers can read it at a steep angle
  ctx.save()
  ctx.font = `bold ${1.7 * m}px Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(9.2 * m, 10 * m)
  ctx.scale(1, 2.6)
  ctx.fillText('SLOW', 0, 0)
  ctx.restore()
  ctx.save()
  ctx.font = `bold ${1.7 * m}px Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(14.8 * m, 21 * m)
  ctx.scale(1, 2.6)
  ctx.fillText('STOP', 0, 0)
  ctx.restore()
}

function drawChecker(ctx) {
  const cell = SIZE / 8
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#2f3442' : '#e2e5ec'
      ctx.fillRect(x * cell, y * cell, cell, cell)
    }
  }
}

function drawBricks(ctx) {
  const rows = 16
  const perRow = 4
  const h = SIZE / rows
  const w = SIZE / perRow
  const rand = random(3)
  ctx.fillStyle = '#c9c1b4'
  ctx.fillRect(0, 0, SIZE, SIZE)
  for (let row = 0; row < rows; row++) {
    const shift = row % 2 ? w / 2 : 0
    for (let i = -1; i < perRow; i++) {
      const shade = 120 + Math.floor(rand() * 50)
      ctx.fillStyle = `rgb(${shade + 40}, ${shade - 50}, ${shade - 70})`
      ctx.fillRect(i * w + shift + 4, row * h + 4, w - 8, h - 8)
    }
  }
  speckle(ctx, 12000, ['rgba(0,0,0,0.18)', 'rgba(255,255,255,0.12)'], 2, 11)
}

// tile = how many metres one copy of the image covers, across and along the road
export const TEXTURES = {
  road: { draw: drawRoad, tile: [24, 24] },
  checker: { draw: drawChecker, tile: [4, 4] },
  bricks: { draw: drawBricks, tile: [4, 4] },
}

function makeCanvas(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas
}

// the mip chain is built by hand (each level half the size of the one before),
// so the same chain can also be tinted per level for the colour view
const chains = new Map()

function getChain(id, tinted) {
  const key = `${id}-${tinted}`
  if (chains.has(key)) return chains.get(key)

  let chain
  if (tinted) {
    chain = getChain(id, false).map((level, index) => {
      const canvas = makeCanvas(level.width)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(level, 0, 0)
      ctx.globalAlpha = 0.6
      ctx.fillStyle = MIP_COLORS[Math.min(index, MIP_COLORS.length - 1)]
      ctx.fillRect(0, 0, level.width, level.width)
      return canvas
    })
  } else {
    const base = makeCanvas(SIZE)
    TEXTURES[id].draw(base.getContext('2d'))
    chain = [base]
    for (let size = SIZE / 2; size >= 1; size /= 2) {
      const canvas = makeCanvas(size)
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(chain.at(-1), 0, 0, size, size)
      chain.push(canvas)
    }
  }

  chains.set(key, chain)
  return chain
}

export function createFilterTexture(id, tinted, filter, anisotropy) {
  const chain = getChain(id, tinted)
  const texture = new CanvasTexture(chain[0])
  texture.mipmaps = chain
  texture.generateMipmaps = false
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping

  const [across, along] = TEXTURES[id].tile
  texture.repeat.set(ROAD_WIDTH / across, ROAD_LENGTH / along)

  // point skips the mipmaps entirely, bilinear snaps to the nearest one, trilinear blends two
  texture.magFilter = filter === 'point' ? NearestFilter : LinearFilter
  texture.minFilter = {
    point: NearestFilter,
    bilinear: LinearMipmapNearestFilter,
    trilinear: LinearMipmapLinearFilter,
    anisotropic: LinearMipmapLinearFilter,
  }[filter]
  texture.anisotropy = filter === 'anisotropic' ? anisotropy : 1
  return texture
}
