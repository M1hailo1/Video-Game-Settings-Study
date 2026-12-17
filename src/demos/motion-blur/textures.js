import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

function drawTexture(width, height, repeat, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat, repeat)
  return texture
}

// fixed seed so both compare canvases get the same pattern
function random(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

function speckle(ctx, width, height, colors, count, seed) {
  const next = random(seed)
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(next() * colors.length)]
    ctx.fillRect(next() * width, next() * height, 2 + next() * 3, 2 + next() * 3)
  }
}

// mowing stripes and speckles give the grass detail that visibly smears
export function createGrassTexture() {
  return drawTexture(256, 256, 40, (ctx, width, height) => {
    ctx.fillStyle = '#4f8a3a'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#5c9a44'
    ctx.fillRect(0, 0, width / 2, height)
    speckle(ctx, width, height, ['#3f7330', '#6aa84f', '#477f35'], 900, 7)
  })
}

export function createAsphaltTexture() {
  return drawTexture(256, 256, 24, (ctx, width, height) => {
    ctx.fillStyle = '#3b3d42'
    ctx.fillRect(0, 0, width, height)
    speckle(ctx, width, height, ['#2c2e32', '#4d5056', '#55585e'], 1400, 11)
  })
}

export function createCheckerTexture() {
  return drawTexture(256, 64, 1, (ctx, width, height) => {
    const cell = height / 4
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < width / cell; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#f2f2f2' : '#15161a'
        ctx.fillRect(x * cell, y * cell, cell, cell)
      }
    }
  })
}

export function createBillboardTexture() {
  return drawTexture(256, 128, 1, (ctx, width, height) => {
    ctx.fillStyle = '#f4f1e8'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#1f5fbf'
    for (let x = -height; x < width; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, height)
      ctx.lineTo(x + 20, height)
      ctx.lineTo(x + 20 + height, 0)
      ctx.lineTo(x + height, 0)
      ctx.fill()
    }
    ctx.fillStyle = '#f4f1e8'
    ctx.fillRect(width * 0.18, height * 0.3, width * 0.64, height * 0.4)
    ctx.fillStyle = '#15161a'
    ctx.font = `bold ${height * 0.3}px Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('LAB', width / 2, height / 2 + 2)
  })
}
