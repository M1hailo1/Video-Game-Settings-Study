import { CanvasTexture, SRGBColorSpace } from 'three'

const SIZE = 128

function polygon(ctx, points) {
  ctx.beginPath()
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.closePath()
}

function star(ctx, cx, cy, radius) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? radius * 0.45 : radius
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]
  })
  polygon(ctx, points)
}

const SHAPES = {
  arrow: (ctx) =>
    polygon(ctx, [
      [24, 36],
      [104, 36],
      [64, 100],
    ]),
  circle: (ctx) => {
    ctx.beginPath()
    ctx.arc(64, 64, 42, 0, Math.PI * 2)
    ctx.moveTo(84, 64)
    ctx.arc(64, 64, 20, 0, Math.PI * 2, true)
  },
  cross: (ctx) =>
    polygon(ctx, [
      [38, 18],
      [64, 44],
      [90, 18],
      [110, 38],
      [84, 64],
      [110, 90],
      [90, 110],
      [64, 84],
      [38, 110],
      [18, 90],
      [44, 64],
      [18, 38],
    ]),
  plus: (ctx) =>
    polygon(ctx, [
      [48, 18],
      [80, 18],
      [80, 48],
      [110, 48],
      [110, 80],
      [80, 80],
      [80, 110],
      [48, 110],
      [48, 80],
      [18, 80],
      [18, 48],
      [48, 48],
    ]),
  warning: (ctx) => {
    polygon(ctx, [
      [64, 14],
      [118, 110],
      [10, 110],
    ])
    ctx.rect(57, 86, 14, 14)
    ctx.rect(57, 48, 14, 30)
  },
  star: (ctx) => star(ctx, 64, 68, 50),
}

// white with a dark outline, so the material's color can tint it
export function iconTexture(name) {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  SHAPES[name](ctx)
  ctx.lineJoin = 'round'
  ctx.lineWidth = 12
  ctx.strokeStyle = '#14161c'
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.fill('evenodd')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
