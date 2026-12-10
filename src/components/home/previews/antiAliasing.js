import { mixColor } from './canvas.js'

// sample positions inside one pixel; 8x is the standard D3D pattern
const PATTERNS = [
  [[0.5, 0.5]],
  [
    [0.25, 0.25],
    [0.75, 0.75],
  ],
  [
    [0.375, 0.125],
    [0.875, 0.375],
    [0.125, 0.625],
    [0.625, 0.875],
  ],
  [
    [9, 5],
    [7, 11],
    [13, 9],
    [5, 3],
    [3, 13],
    [1, 7],
    [11, 15],
    [15, 1],
  ].map(([x, y]) => [x / 16, y / 16]),
]

const CELL = 14
const BG = [20, 24, 38]
const FG = [79, 209, 197]

function edge(a, b, x, y) {
  return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
}

export function drawAntiAliasing(ctx, w, h, level) {
  const triangle = [
    [w * 0.1, h * 0.86],
    [w * 0.58, h * 0.1],
    [w * 0.92, h * 0.7],
  ]
  if (edge(triangle[0], triangle[1], ...triangle[2]) < 0) triangle.reverse()
  const inside = (x, y) =>
    edge(triangle[0], triangle[1], x, y) >= 0 &&
    edge(triangle[1], triangle[2], x, y) >= 0 &&
    edge(triangle[2], triangle[0], x, y) >= 0

  const samples = PATTERNS[level]
  for (let y = 0; y < h; y += CELL) {
    for (let x = 0; x < w; x += CELL) {
      let hits = 0
      for (const [sx, sy] of samples) {
        if (inside(x + sx * CELL, y + sy * CELL)) hits++
      }
      ctx.fillStyle = mixColor(BG, FG, hits / samples.length)
      ctx.fillRect(x, y, CELL, CELL)
    }
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = 0; x <= w; x += CELL) {
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, h)
  }
  for (let y = 0; y <= h; y += CELL) {
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(w, y + 0.5)
  }
  ctx.stroke()

  // the real edge the pixels are trying to show
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.beginPath()
  ctx.moveTo(...triangle[0])
  ctx.lineTo(...triangle[1])
  ctx.lineTo(...triangle[2])
  ctx.closePath()
  ctx.stroke()
  ctx.setLineDash([])
}
