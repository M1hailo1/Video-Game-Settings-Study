import { makeCanvas } from './canvas.js'

// light of each pixel where 1 is the brightest an SDR screen can do
function sunset(x, y, ratio) {
  const sun = Math.hypot((x - 0.62) * ratio, y - 0.5)
  const glow = 2.6 * Math.exp(-sun * 5.5)
  const height = Math.max(0, 0.72 - y)
  let light = [
    0.75 - height * 0.8 + glow,
    0.3 - height * 0.25 + glow * 0.5,
    0.16 + height * 0.25 + glow * 0.17,
  ]

  const wave = Math.sin(x * 9 + Math.sin(y * 31) * 1.2) * 0.5 + Math.sin(y * 46 + x * 5) * 0.5
  const cloud = Math.min(Math.max(wave * 1.6, 0), 1) * (y < 0.62 ? 1 : 0)
  light = light.map((value) => value * (1 - cloud * 0.55))
  if (sun < 0.085) light = [9, 6.5, 3.4]
  return light
}

function screen(light, hdr) {
  if (!hdr) return light.map((value) => 0.62 * (1 - Math.exp(-value * 1.5)))
  // same hue, only the brightness slows down
  const top = Math.max(...light)
  return light.map((value) => (value / top) * (1 - Math.exp(-top * 0.75)))
}

export function drawHdr(ctx, w, h, level) {
  const width = Math.min(Math.round(w), 360)
  const height = Math.round((width * h) / w)
  const layer = makeCanvas(width, height)
  const layerCtx = layer.getContext('2d')
  const image = layerCtx.createImageData(layer.width, layer.height)
  for (let y = 0; y < layer.height; y++) {
    for (let x = 0; x < layer.width; x++) {
      const light = sunset(x / width, y / height, w / h)
      const color = screen(light, level === 1)
      const i = (y * layer.width + x) * 4
      for (let c = 0; c < 3; c++) image.data[i + c] = 255 * color[c] ** (1 / 2.2)
      image.data[i + 3] = 255
    }
  }
  layerCtx.putImageData(image, 0, 0)
  ctx.drawImage(layer, 0, 0, w, h)

  // the same dark town in both, only the windows differ
  ctx.fillStyle = '#0e0c14'
  ctx.fillRect(0, h * 0.8, w, h * 0.2)
  for (let i = 0; i < 12; i++) {
    const top = h * (0.64 + 0.13 * Math.sin(i * 2.4 + 0.6))
    const left = (w * i) / 12
    ctx.fillStyle = '#0e0c14'
    ctx.fillRect(left, top, w / 12 + 1, h - top)
    ctx.fillStyle = level === 1 ? '#ffb13d' : '#c2a67c'
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        if ((i * 7 + row * 5 + col * 3) % 4) continue
        ctx.fillRect(
          left + w * (0.014 + col * 0.021),
          top + h * (0.04 + row * 0.07),
          w * 0.011,
          h * 0.03,
        )
      }
    }
  }
}
