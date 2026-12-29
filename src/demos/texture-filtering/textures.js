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
export const ROAD_LENGTH = 384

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

// seeded, so the cobbles look the same on both compare canvases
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

function shaded(rand, [r, g, b], spread) {
  const shift = (rand() - 0.5) * spread
  return `rgb(${r + shift}, ${g + shift}, ${b + shift})`
}

// a 24 × 24 m piece of an old street: pavements, cobbles, two tram tracks and a crossing
function drawStreet(ctx) {
  const m = SIZE / 24
  const rand = random(7)
  ctx.fillStyle = '#4d4a46'
  ctx.fillRect(0, 0, SIZE, SIZE)
  const [columns, rows] = [64, 96]
  const [w, h] = [(15 * m) / columns, SIZE / rows]
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < columns; i++) {
      ctx.fillStyle = shaded(rand, [134, 127, 118], 52)
      ctx.fillRect(4.5 * m + (i + (row % 2) * 0.5) * w, row * h, w - 1.6, h - 1.6)
    }
  }

  // pavements of big slabs, with a light kerb
  for (const from of [0, 19.5]) {
    ctx.fillStyle = '#8b8375'
    ctx.fillRect(from * m, 0, 4.5 * m, SIZE)
    for (let row = 0; row < 24; row++) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = shaded(rand, [187, 177, 160], 22)
        ctx.fillRect((from + i * 1.125) * m + 1.5, row * m + 1.5, 1.125 * m - 3, m - 3)
      }
    }
  }
  ctx.fillStyle = '#d8d1c2'
  ctx.fillRect(4.2 * m, 0, 0.3 * m, SIZE)
  ctx.fillRect(19.5 * m, 0, 0.3 * m, SIZE)

  for (const track of [9.9, 14.1]) {
    ctx.fillStyle = 'rgba(40, 36, 32, 0.35)'
    ctx.fillRect((track - 0.95) * m, 0, 1.9 * m, SIZE)
    for (const rail of [-0.72, 0.72]) {
      ctx.fillStyle = '#26282b'
      ctx.fillRect((track + rail - 0.1) * m, 0, 0.2 * m, SIZE)
      ctx.fillStyle = '#c3c8cc'
      ctx.fillRect((track + rail - 0.04) * m, 0, 0.08 * m, SIZE)
    }
  }

  ctx.fillStyle = '#ece8dc'
  for (let i = 0; i < 12; i++) ctx.fillRect((5.15 + i * 1.2) * m, 2 * m, 0.6 * m, 3.2 * m)

  // road text is painted long and narrow so drivers can read it at a steep angle
  ctx.font = `bold ${1.15 * m}px Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const x of [6.9, 17.1]) {
    ctx.save()
    ctx.translate(x * m, 14 * m)
    ctx.scale(1, 2.6)
    ctx.fillText('TRAM', 0, 0)
    ctx.restore()
  }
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

// the four houses of the street, each texture covers one facade 12 m wide
export const FACADES = [
  { brick: [158, 84, 62], trim: '#e2d8c3', wood: '#2d4a3c' },
  { plaster: '#d9b36c', trim: '#f3ead6', wood: '#5a3524' },
  { brick: [128, 72, 60], trim: '#cfc5b2', wood: '#25405c' },
  { plaster: '#b9c4a4', trim: '#efe7d4', wood: '#6b2a26' },
]

const drawFacade =
  ({ brick, plaster, trim, wood }, seed) =>
  (ctx) => {
    const m = SIZE / 12
    const rand = random(seed)
    // measured from the ground up, like a wall
    const rect = (color, x, y, width, height) => {
      ctx.fillStyle = color
      ctx.fillRect(x * m, SIZE - (y + height) * m, width * m, height * m)
    }
    if (brick) {
      ctx.fillStyle = '#c4b8a4'
      ctx.fillRect(0, 0, SIZE, SIZE)
      const [columns, rows] = [40, 128]
      for (let row = 0; row < rows; row++) {
        for (let i = 0; i <= columns; i++) {
          ctx.fillStyle = shaded(rand, brick, 44)
          const w = SIZE / columns
          ctx.fillRect((i - (row % 2) / 2) * w, (row * SIZE) / rows, w - 1.6, SIZE / rows - 1.6)
        }
      }
    } else {
      ctx.fillStyle = plaster
      ctx.fillRect(0, 0, SIZE, SIZE)
      speckle(ctx, 9000, ['rgba(0, 0, 0, 0.05)', 'rgba(255, 255, 255, 0.07)'], 5, seed)
      // grooves in the plaster
      for (let y = 4.3; y < 12; y += 0.38) rect('rgba(70, 50, 30, 0.22)', 0, y, 12, 0.03)
    }

    for (const floor of [4.75, 8.45]) {
      for (let i = 0; i < 5; i++) {
        const x = 0.75 + i * 2.3
        rect(trim, x - 0.18, floor - 0.16, 1.66, 2.62)
        rect('rgba(0, 0, 0, 0.3)', x - 0.18, floor - 0.2, 1.66, 0.05)
        rect('#f4efe2', x, floor, 1.3, 2.25)
        const glass = ctx.createLinearGradient(0, SIZE - (floor + 2.2) * m, 0, SIZE - floor * m)
        glass.addColorStop(0, '#7f9db4')
        glass.addColorStop(1, '#2b3b49')
        for (const [px, py, pw, ph] of [
          [0.08, 0.08, 0.53, 1.35],
          [0.69, 0.08, 0.53, 1.35],
          [0.08, 1.53, 0.53, 0.62],
          [0.69, 1.53, 0.53, 0.62],
        ]) {
          rect(glass, x + px, floor + py, pw, ph)
        }
        // curtains, not in every window
        if (rand() < 0.6) {
          rect('rgba(244, 238, 222, 0.75)', x + 0.08, floor + 0.08, 0.2, 1.35)
          rect('rgba(244, 238, 222, 0.75)', x + 1.02, floor + 0.08, 0.2, 1.35)
        }
      }
    }
    rect(trim, 0, 11.55, 12, 0.45)
    for (let x = 0; x < 12; x += 0.4) rect('rgba(60, 45, 30, 0.4)', x, 11.55, 0.18, 0.18)

    // the shop
    rect('#6f675b', 0, 0, 12, 0.35)
    rect(wood, 0.3, 0.1, 11.4, 3.7)
    rect(trim, 0, 3.8, 12, 0.35)
    const light = ctx.createLinearGradient(0, SIZE - 3 * m, 0, SIZE - 0.6 * m)
    light.addColorStop(0, '#f3d08a')
    light.addColorStop(1, '#8a5a33')
    for (const x of [0.6, 3.4, 8.7]) {
      rect(light, x, 0.75, 2.5, 2.2)
      rect(wood, x + 1.21, 0.75, 0.08, 2.2)
      rect(wood, x, 2.35, 2.5, 0.07)
      for (let i = 0; i < 9; i++) {
        const tall = 0.2 + rand() * 0.5
        rect(`hsl(${Math.floor(rand() * 360)} 45% 45%)`, x + 0.12 + i * 0.26, 0.75, 0.19, tall)
      }
    }
    rect('#241a14', 6.4, 0.1, 1.9, 2.9)
    rect(wood, 6.5, 0.1, 0.82, 2.8)
    rect(wood, 7.38, 0.1, 0.82, 2.8)
    rect('#d9b36c', 6.62, 1.1, 0.58, 1.6)
    rect('#d9b36c', 7.5, 1.1, 0.58, 1.6)
  }

// tile = how many metres one copy of the image covers, across and along the road
export const TEXTURES = {
  road: { draw: drawStreet, tile: [24, 24] },
  checker: { draw: drawChecker, tile: [4, 4] },
  bricks: { draw: drawBricks, tile: [4, 4] },
}
const DRAW = { ...TEXTURES }
FACADES.forEach((facade, i) => {
  DRAW[`facade${i}`] = { draw: drawFacade(facade, 20 + i) }
})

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
    DRAW[id].draw(base.getContext('2d'))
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

  const tile = TEXTURES[id]?.tile
  if (tile) texture.repeat.set(ROAD_WIDTH / tile[0], ROAD_LENGTH / tile[1])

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
