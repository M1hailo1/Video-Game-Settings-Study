import { makeCanvas } from './canvas.js'

const MODES = ['bilinear', 'trilinear', 4, 16]
const LIGHT = [222, 226, 235]
const DARK = [52, 58, 82]

function fract(x) {
  return x - Math.floor(x)
}

// checkerboard averaged over a footprint of width w (box filter), so blur comes out analytically
function filteredChecker(u, v, w) {
  const tri = (p) =>
    (2 *
      (Math.abs(fract((p - 0.5 * w) * 0.5) - 0.5) - Math.abs(fract((p + 0.5 * w) * 0.5) - 0.5))) /
    w
  return 0.5 - 0.5 * tri(u) * tri(v)
}

// how many texels one screen pixel covers, after the filter does its job
function footprint(mode, across, along) {
  const major = Math.max(across, along)
  const minor = Math.min(across, along)
  if (mode === 'bilinear') return major < 1 ? major : 2 ** Math.ceil(Math.log2(major))
  if (mode === 'trilinear') return major
  return Math.max(major / mode, minor)
}

export function drawTextureFiltering(ctx, w, h, level) {
  const width = Math.round(w)
  const height = Math.round(h)
  const canvas = makeCanvas(width, height)
  const offCtx = canvas.getContext('2d')
  const image = offCtx.createImageData(width, height)
  const data = image.data
  const mode = MODES[level]

  const horizon = height * 0.28
  const focal = height * 0.9
  const tile = 0.3

  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - horizon
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (dy <= 0) {
        const t = y / horizon
        data[i] = 24 + t * 70
        data[i + 1] = 32 + t * 80
        data[i + 2] = 60 + t * 100
      } else {
        const z = focal / dy
        const u = ((x + 0.5 - width / 2) * z) / focal / tile
        const v = z / tile
        const across = z / focal / tile
        const along = focal / (dy * dy) / tile
        const t = filteredChecker(u, v, footprint(mode, across, along))
        data[i] = DARK[0] + (LIGHT[0] - DARK[0]) * t
        data[i + 1] = DARK[1] + (LIGHT[1] - DARK[1]) * t
        data[i + 2] = DARK[2] + (LIGHT[2] - DARK[2]) * t
      }
      data[i + 3] = 255
    }
  }

  offCtx.putImageData(image, 0, 0)
  ctx.drawImage(canvas, 0, 0, w, h)
}
