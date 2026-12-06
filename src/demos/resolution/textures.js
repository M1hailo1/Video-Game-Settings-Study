import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

// letters shrink row by row, so the number of readable rows shows how sharp the image is
const CHART_ROWS = [
  ['E', 200],
  ['FP', 140],
  ['TOZ', 104],
  ['LPED', 80],
  ['PECFD', 62],
  ['EDFCZP', 48],
  ['FELOPZD', 38],
  ['DEFPOTEC', 30],
  ['LEFODPCT', 24],
  ['FDPLTCEO', 19],
]

function drawTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 16
  return texture
}

export function createEyeChartTexture() {
  return drawTexture(1024, 1100, (ctx, width) => {
    ctx.fillStyle = '#f4f1ea'
    ctx.fillRect(0, 0, width, 1100)
    ctx.fillStyle = '#16181d'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'

    let y = 50
    for (const [letters, size] of CHART_ROWS) {
      ctx.font = `bold ${size}px Arial, sans-serif`
      ctx.fillText(letters.split('').join(' '), width / 2, y)
      y += size * 1.25
    }
  })
}

export function createFenceTexture(repeatX, repeatY) {
  const texture = drawTexture(128, 128, (ctx, size) => {
    ctx.strokeStyle = '#c3c9d2'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(size, size)
    ctx.moveTo(size, 0)
    ctx.lineTo(0, size)
    ctx.stroke()
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  return texture
}

export function createCheckerTexture(repeat) {
  const texture = drawTexture(128, 128, (ctx, size) => {
    const half = size / 2
    ctx.fillStyle = '#d9dce3'
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = '#4a5063'
    ctx.fillRect(0, 0, half, half)
    ctx.fillRect(half, half, half, half)
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat, repeat)
  return texture
}
