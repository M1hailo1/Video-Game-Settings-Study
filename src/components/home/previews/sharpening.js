import { makeCanvas } from './canvas.js'

const STRENGTHS = [0, 1, 2.6]
const SMALL = 0.3

function drawSign(ctx, w, h) {
  ctx.fillStyle = '#6f7f78'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#7d8d85'
  for (let row = 0; row < 7; row++) {
    for (let col = -1; col < 8; col++) {
      const x = (col + (row % 2) / 2) * w * 0.145
      ctx.fillRect(x, row * h * 0.15, w * 0.135, h * 0.135)
    }
  }
  ctx.fillStyle = '#ded6c0'
  ctx.fillRect(w * 0.16, h * 0.16, w * 0.68, h * 0.68)
  ctx.fillStyle = '#3a3f47'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `bold ${h * 0.25}px Arial, sans-serif`
  ctx.fillText('SALE', w / 2, h * 0.36)
  ctx.font = `bold ${h * 0.095}px Arial, sans-serif`
  ctx.fillText('Every day 9 to 17', w / 2, h * 0.57, w * 0.6)
  ctx.fillText('Second floor', w / 2, h * 0.71)
}

// adds the difference between each pixel and the average of its neighbours
function sharpen(image, strength, reach) {
  const { data, width, height } = image
  const source = data.slice()
  const at = (x, y, c) =>
    source[
      (Math.min(Math.max(y, 0), height - 1) * width + Math.min(Math.max(x, 0), width - 1)) * 4 + c
    ]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      for (let c = 0; c < 3; c++) {
        const around =
          at(x - reach, y, c) + at(x + reach, y, c) + at(x, y - reach, c) + at(x, y + reach, c)
        const value = at(x, y, c)
        data[(y * width + x) * 4 + c] = value + (value - around / 4) * strength
      }
    }
  }
}

export function drawSharpening(ctx, w, h, level, dpr) {
  // drawn small and stretched, like an upscaled image
  const small = makeCanvas(w * SMALL, h * SMALL)
  const smallCtx = small.getContext('2d')
  smallCtx.scale(small.width / w, small.height / h)
  drawSign(smallCtx, w, h)

  const full = makeCanvas(w * dpr, h * dpr)
  const fullCtx = full.getContext('2d')
  fullCtx.imageSmoothingQuality = 'high'
  fullCtx.drawImage(small, 0, 0, full.width, full.height)
  if (STRENGTHS[level]) {
    const image = fullCtx.getImageData(0, 0, full.width, full.height)
    sharpen(image, STRENGTHS[level], Math.round(2 * dpr))
    fullCtx.putImageData(image, 0, 0)
  }
  ctx.drawImage(full, 0, 0, w, h)
}
