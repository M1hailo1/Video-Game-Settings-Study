import { makeCanvas } from './canvas.js'

// smear length as a share of the width; the camera follows the warrior, so the world blurs
const SMEARS = [0, 0.045, 0.11]
// how far the sword gets during one frame, in radians
const SWINGS = [0, 0.45, 0.95]
const COPIES = 16

function shape(ctx, color, points) {
  ctx.fillStyle = color
  ctx.beginPath()
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.fill()
}

function drawWorld(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.7)
  sky.addColorStop(0, '#16264a')
  sky.addColorStop(1, '#5a6f92')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#f3efda'
  ctx.beginPath()
  ctx.arc(w * 0.26, h * 0.24, h * 0.15, 0, Math.PI * 2)
  ctx.fill()

  const peaks = [0.5, 0.36, 0.52, 0.4, 0.55, 0.3, 0.48, 0.38, 0.54]
  shape(ctx, '#2b3c59', [
    [0, h * 0.7],
    ...peaks.map((y, i) => [(w * i) / (peaks.length - 1), h * y]),
    [w, h * 0.7],
  ])

  // the pagoda, one floor at a time
  for (let i = 0; i < 4; i++) {
    const [x, y, half] = [w * 0.26, h * (0.68 - i * 0.11), w * (0.085 - i * 0.013)]
    ctx.fillStyle = '#b7a98b'
    ctx.fillRect(x - half * 0.6, y - h * 0.08, half * 1.2, h * 0.08)
    ctx.fillStyle = '#ffb24d'
    ctx.fillRect(x - half * 0.2, y - h * 0.06, half * 0.4, h * 0.045)
    shape(ctx, '#18202e', [
      [x - half, y - h * 0.07],
      [x - half * 0.5, y - h * 0.115],
      [x + half * 0.5, y - h * 0.115],
      [x + half, y - h * 0.07],
    ])
  }

  ctx.fillStyle = '#c2382b'
  ctx.fillRect(w * 0.64, h * 0.36, w * 0.022, h * 0.36)
  ctx.fillRect(w * 0.86, h * 0.36, w * 0.022, h * 0.36)
  ctx.fillRect(w * 0.61, h * 0.42, w * 0.3, h * 0.03)
  ctx.fillRect(w * 0.59, h * 0.32, w * 0.34, h * 0.04)
  ctx.fillStyle = '#18202e'
  ctx.fillRect(w * 0.58, h * 0.295, w * 0.36, h * 0.028)

  ctx.fillStyle = '#2c3d38'
  ctx.fillRect(0, h * 0.7, w, h * 0.3)
  for (let i = 0; i < 150; i++) {
    const x = w * ((i * 0.618) % 1)
    const y = h * (0.72 + 0.3 * ((i * 0.377) % 1))
    const tall = h * (0.05 + 0.05 * ((i * 0.733) % 1))
    shape(ctx, i % 3 ? '#8fa399' : '#5c7268', [
      [x, y],
      [x + w * 0.012, y - tall],
      [x + w * 0.006, y],
    ])
  }
}

function drawSword(ctx, h, angle) {
  ctx.save()
  ctx.rotate(angle)
  shape(ctx, '#e8f0fb', [
    [h * 0.03, -h * 0.011],
    [h * 0.4, -h * 0.009],
    [h * 0.44, h * 0.006],
    [h * 0.03, h * 0.011],
  ])
  ctx.restore()
}

function drawWarrior(ctx, w, h) {
  const at = (points) => points.map(([x, y]) => [w * 0.44 + x * h, h * y])
  // the scarf flies behind
  shape(
    ctx,
    '#d2352b',
    at([
      [-0.02, 0.45],
      [-0.2, 0.41],
      [-0.36, 0.46],
      [-0.34, 0.51],
      [-0.19, 0.47],
      [0, 0.51],
    ]),
  )
  shape(
    ctx,
    '#d9cfb6',
    at([
      [-0.15, 0.78],
      [-0.09, 0.8],
      [-0.17, 0.93],
      [-0.23, 0.92],
    ]),
  )
  shape(
    ctx,
    '#d9cfb6',
    at([
      [0.12, 0.76],
      [0.18, 0.76],
      [0.18, 0.93],
      [0.12, 0.93],
    ]),
  )
  shape(
    ctx,
    '#1d2850',
    at([
      [-0.07, 0.64],
      [0.08, 0.64],
      [0.2, 0.79],
      [0.1, 0.82],
      [0.01, 0.73],
      [-0.08, 0.84],
      [-0.18, 0.79],
    ]),
  )
  shape(
    ctx,
    '#2b3a70',
    at([
      [-0.07, 0.46],
      [0.07, 0.46],
      [0.09, 0.66],
      [-0.08, 0.66],
    ]),
  )
  shape(
    ctx,
    '#d2352b',
    at([
      [-0.08, 0.62],
      [0.09, 0.62],
      [0.09, 0.66],
      [-0.08, 0.66],
    ]),
  )
  shape(
    ctx,
    '#2b3a70',
    at([
      [0.02, 0.47],
      [0.08, 0.47],
      [0.2, 0.54],
      [0.18, 0.59],
    ]),
  )
  shape(
    ctx,
    '#c99b72',
    at([
      [-0.04, 0.38],
      [0.05, 0.38],
      [0.04, 0.46],
      [-0.03, 0.46],
    ]),
  )
  shape(
    ctx,
    '#d8b264',
    at([
      [-0.15, 0.41],
      [0.01, 0.31],
      [0.17, 0.41],
    ]),
  )
}

export function drawMotionBlur(ctx, w, h, level, dpr) {
  const smear = SMEARS[level] * w
  // the sharp world also fills the strips at the edges that the shifted copies leave uncovered
  drawWorld(ctx, w, h)
  if (smear) {
    const world = makeCanvas(w * dpr, h * dpr)
    const worldCtx = world.getContext('2d')
    worldCtx.scale(dpr, dpr)
    drawWorld(worldCtx, w, h)

    // copies spread along the motion, each blended in so the result is their average
    for (let i = 0; i < COPIES; i++) {
      ctx.globalAlpha = 1 / (i + 1)
      const offset = (i / (COPIES - 1) - 0.5) * smear
      ctx.drawImage(world, offset, 0, w, h)
    }
    ctx.globalAlpha = 1
  }

  ctx.save()
  ctx.translate(w * 0.44 + h * 0.19, h * 0.565)
  const copies = smear ? COPIES * 3 : 1
  ctx.globalAlpha = smear ? 0.09 : 1
  for (let i = 0; i < copies; i++) {
    drawSword(ctx, h, -0.45 + (i / copies - 0.5) * SWINGS[level])
  }
  ctx.restore()
  drawWarrior(ctx, w, h)
}
