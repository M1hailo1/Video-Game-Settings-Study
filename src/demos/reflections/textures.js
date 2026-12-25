import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

const CELL = 512
const GRID = 4
const EDGE = 12 // keeps neighbours from bleeding in at a distance
const SIZE = CELL * GRID
const NAMES = [
  'plain',
  'brick',
  'brickLit',
  'stone',
  'stoneLit',
  'store',
  'pizzeria',
  'pizza',
  'paper',
  'taxi',
]

const corner = (name) => {
  const i = NAMES.indexOf(name)
  return [(i % GRID) * CELL, Math.floor(i / GRID) * CELL]
}

// where a point of a 0..1 surface ends up in the shared picture
export function atlasUv(name, u, v) {
  const [x, y] = corner(name)
  const inside = CELL - EDGE * 2
  return [(x + EDGE + u * inside) / SIZE, 1 - (y + EDGE + (1 - v) * inside) / SIZE]
}

function fitText(ctx, text, x, y, width, size, font) {
  do {
    ctx.font = `${size}px ${font}`
    size -= 2
  } while (ctx.measureText(text).width > width)
  ctx.fillText(text, x, y)
}

function brickWall(ctx, random) {
  ctx.fillStyle = '#b9aca2'
  ctx.fillRect(0, 0, CELL, CELL)
  for (let row = 0; row < 32; row++) {
    for (let i = -1; i < 11; i++) {
      ctx.fillStyle = `hsl(14, 12%, ${70 + random() * 18}%)`
      ctx.fillRect(i * 48 + (row % 2) * 24, row * 16, 45, 13)
    }
  }
}

function stoneWall(ctx, random) {
  for (let row = 0; row < 8; row++) {
    for (let i = -1; i < 5; i++) {
      ctx.fillStyle = `hsl(38, 10%, ${78 + random() * 10}%)`
      ctx.fillRect(i * 128 + (row % 2) * 64, row * 64, 126, 62)
    }
  }
}

function windowPane(ctx, lit) {
  ctx.fillStyle = '#ece4d6'
  ctx.fillRect(146, 96, 220, 320)
  ctx.fillRect(126, 410, 260, 26)
  const glass = ctx.createLinearGradient(0, 110, 0, 400)
  glass.addColorStop(0, lit ? '#ffe2a0' : '#7e97ab')
  glass.addColorStop(1, lit ? '#f0ab52' : '#2c3a48')
  ctx.fillStyle = glass
  ctx.fillRect(164, 112, 184, 288)
  if (lit) {
    ctx.fillStyle = 'rgba(150, 82, 48, 0.55)'
    ctx.fillRect(164, 112, 40, 288)
    ctx.fillRect(308, 112, 40, 288)
  }
  ctx.fillStyle = '#ece4d6'
  ctx.fillRect(164, 250, 184, 12)
}

function shopFront(ctx, pizza) {
  ctx.fillStyle = pizza ? '#31463d' : '#6f7376'
  ctx.fillRect(0, 0, CELL, CELL)
  const glow = ctx.createLinearGradient(0, 90, 0, 420)
  glow.addColorStop(0, pizza ? '#ffe9b5' : '#dfe3df')
  glow.addColorStop(1, pizza ? '#d98d42' : '#8d8f8a')
  ctx.fillStyle = glow
  ctx.fillRect(30, 60, 300, 340)
  ctx.fillRect(362, 60, 120, 400)
  if (!pizza) {
    ctx.fillStyle = '#4c5154'
    ctx.fillRect(362, 250, 120, 12)
    ctx.fillRect(176, 60, 8, 340)
    for (let i = 0; i < 6; i++) ctx.fillRect(44 + i * 48, 400 - 60 - ((i * 37) % 80), 32, 200)
    ctx.fillStyle = '#6f7376'
    ctx.fillRect(30, 400, 300, 112)
    return
  }
  ctx.fillStyle = '#6d3a22'
  ctx.fillRect(30, 300, 300, 100)
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#f4c55c'
    ctx.beginPath()
    ctx.ellipse(80 + i * 98, 292, 42, 15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c23b26'
    for (let k = 0; k < 4; k++) ctx.fillRect(54 + i * 98 + k * 15, 284 + (k % 2) * 8, 8, 6)
  }
}

export function createAtlas(labels) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  const random = createRandom(11)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SIZE, SIZE)
  const cell = (name, draw) => {
    ctx.save()
    ctx.translate(...corner(name))
    ctx.beginPath()
    ctx.rect(0, 0, CELL, CELL)
    ctx.clip()
    draw()
    ctx.restore()
  }
  for (const lit of [false, true]) {
    cell(lit ? 'brickLit' : 'brick', () => {
      brickWall(ctx, random)
      windowPane(ctx, lit)
    })
    cell(lit ? 'stoneLit' : 'stone', () => {
      stoneWall(ctx, random)
      windowPane(ctx, lit)
    })
  }
  cell('store', () => shopFront(ctx, false))
  cell('pizzeria', () => shopFront(ctx, true))
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // signs are drawn squashed into the square cell and stretched back by the surface
  cell('pizza', () => {
    ctx.fillStyle = '#a81f1c'
    ctx.fillRect(0, 0, CELL, CELL)
    ctx.scale(0.25, 1)
    ctx.fillStyle = '#fff1cf'
    fitText(ctx, labels.pizza, CELL * 2, 270, 1800, 380, '"Arial Black", Arial, sans-serif')
  })
  cell('paper', () => {
    ctx.fillStyle = '#f3efe4'
    ctx.fillRect(0, 0, CELL, CELL)
    ctx.fillStyle = '#1b1b1b'
    fitText(ctx, labels.paper, 256, 62, 450, 70, 'Georgia, serif')
    ctx.fillRect(30, 104, 452, 5)
    labels.headline.forEach((line, i) =>
      fitText(ctx, line, 256, 164 + i * 84, 450, 96, 'Impact, "Arial Black", sans-serif'),
    )
    ctx.fillStyle = '#7f9bb0'
    ctx.beginPath()
    ctx.ellipse(256, 398, 150, 52, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1b1b1b'
    fitText(ctx, '?', 256, 402, 100, 90, 'Georgia, serif')
  })
  cell('taxi', () => {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, CELL, CELL)
    ctx.scale(0.4, 1)
    ctx.fillStyle = '#17191c'
    fitText(ctx, 'TAXI', 640, 280, 1000, 420, '"Arial Black", Arial, sans-serif')
  })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createAsphalt() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const random = createRandom(4)
  ctx.fillStyle = '#74767a'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 16000; i++) {
    const light = 85 + random() * 70
    ctx.fillStyle = `rgba(${light}, ${light}, ${light + 3}, 0.5)`
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.anisotropy = 8
  return texture
}
