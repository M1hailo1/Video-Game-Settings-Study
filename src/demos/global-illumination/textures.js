import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three'

const WIDTH = 2048
const HEIGHT = 1024
const EDGE = 6 // keeps neighbours from bleeding in at a distance
const CELLS = {
  name: [0, 0, 1024, 256],
  wagon: [0, 256, 512, 512],
  cab: [512, 256, 512, 512],
  poster: [1024, 0, 512, 716],
  map: [1536, 0, 512, 366],
  warning: [1536, 380, 512, 512],
}
// average colour of each picture, used for the light that bounces off it
const MEANS = {
  name: [0.42, 0.42, 0.4],
  wagon: [0.1, 0.17, 0.14],
  cab: [0.1, 0.17, 0.13],
  poster: [0.45, 0.32, 0.18],
  map: [0.6, 0.52, 0.38],
  warning: [0.6, 0.42, 0.05],
}

export const cellMean = (name) => MEANS[name]

export function cellUv(name, u, v) {
  const [x, y, w, h] = CELLS[name]
  return [
    (x + EDGE + u * (w - EDGE * 2)) / WIDTH,
    1 - (y + EDGE + (1 - v) * (h - EDGE * 2)) / HEIGHT,
  ]
}

function fitText(ctx, text, x, y, width, size, weight = 700) {
  do {
    ctx.font = `${weight} ${size}px 'Arial Narrow', Arial, sans-serif`
    size -= 2
  } while (ctx.measureText(text).width > width)
  ctx.fillText(text, x, y)
}

const PAINT = {
  name(ctx, w, h, { name, line }) {
    ctx.fillStyle = '#f1eee4'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#26282a'
    ctx.lineWidth = 10
    ctx.strokeRect(16, 16, w - 32, h - 32)
    ctx.fillStyle = '#26282a'
    fitText(ctx, name, w / 2 + 80, h / 2 + 4, w - 290, 124)
    ctx.fillStyle = '#c4281f'
    ctx.beginPath()
    ctx.arc(128, h / 2, 76, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    fitText(ctx, line, 128, h / 2 + 5, 120, 92)
  },
  poster(ctx, w, h, { poster }) {
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#e9b25a')
    sky.addColorStop(1, '#c8542c')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#f6d58c'
    for (let i = 0; i < 12; i++) {
      ctx.beginPath()
      ctx.moveTo(w / 2, 330)
      ctx.arc(w / 2, 330, 420, (i * Math.PI) / 6, (i * Math.PI) / 6 + 0.24)
      ctx.fill()
    }
    ctx.fillStyle = '#233f38'
    ctx.beginPath()
    ctx.roundRect(136, 200, 240, 290, [70, 70, 20, 20])
    ctx.fill()
    ctx.fillStyle = '#f7edcf'
    ctx.fillRect(166, 256, 82, 96)
    ctx.fillRect(264, 256, 82, 96)
    for (const x of [186, 326]) {
      ctx.beginPath()
      ctx.arc(x, 424, 20, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#1f2423'
    ctx.fillRect(0, 520, w, h - 520)
    ctx.fillStyle = '#1f2423'
    fitText(ctx, poster[0], w / 2, 90, w - 50, 74)
    ctx.fillStyle = '#f7edcf'
    fitText(ctx, poster[1], w / 2, 578, w - 70, 48)
    ctx.fillStyle = '#f1b04c'
    fitText(ctx, poster[2], w / 2, 654, w - 90, 76)
  },
  wagon(ctx, w, h) {
    ctx.fillStyle = '#35695a'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d8cda8'
    ctx.fillRect(0, 300, w, 22)
    ctx.fillStyle = '#152023'
    for (const x of [26, 356]) {
      ctx.beginPath()
      ctx.roundRect(x, 96, 130, 160, 14)
      ctx.fill()
    }
    ctx.fillStyle = '#2b5649'
    ctx.fillRect(176, 60, 160, 420)
    ctx.fillStyle = '#152023'
    for (const x of [190, 264]) {
      ctx.beginPath()
      ctx.roundRect(x, 90, 58, 180, 10)
      ctx.fill()
    }
    ctx.fillStyle = '#1b332c'
    ctx.fillRect(253, 60, 6, 420)
    // rust creeping up from the bottom
    for (let i = 0; i < 60; i++) {
      const x = (i * 97) % w
      ctx.fillStyle = `rgba(${110 + (i % 5) * 12}, 60, 28, 0.35)`
      ctx.beginPath()
      ctx.ellipse(x, h - ((i * 31) % 70), 10 + (i % 7) * 5, 8 + (i % 4) * 9, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  },
  cab(ctx, w, h) {
    ctx.fillStyle = '#35695a'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d8cda8'
    ctx.fillRect(0, 300, w, 22)
    ctx.fillStyle = '#152023'
    for (const [x, width] of [
      [36, 130],
      [191, 130],
      [346, 130],
    ]) {
      ctx.beginPath()
      ctx.roundRect(x, 70, width, 180, 16)
      ctx.fill()
    }
    ctx.fillStyle = '#e8e4d2'
    for (const x of [90, w - 90]) {
      ctx.beginPath()
      ctx.arc(x, 390, 34, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#c4281f'
    ctx.fillRect(w / 2 - 60, 350, 120, 80)
    ctx.fillStyle = '#f7edcf'
    fitText(ctx, '33', w / 2, 394, 100, 64)
  },
  map(ctx, w, h) {
    ctx.fillStyle = '#d9c9a2'
    ctx.fillRect(0, 0, w, h)
    const lines = [
      ['#c4281f', [40, 60, 180, 120, 300, 190, 470, 310]],
      ['#2f5fa8', [470, 60, 330, 130, 200, 200, 50, 320]],
      ['#3f8a45', [40, 200, 180, 230, 330, 240, 470, 180]],
    ]
    for (const [color, points] of lines) {
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.lineWidth = 9
      ctx.beginPath()
      for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
      ctx.stroke()
      for (let i = 0; i < points.length; i += 2) {
        ctx.beginPath()
        ctx.arc(points[i], points[i + 1], 13, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  },
  warning(ctx, w, h, { warning }) {
    ctx.fillStyle = '#e8b820'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1d1d1b'
    ctx.beginPath()
    ctx.arc(w / 2, 200, 28, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 3; i++) {
      const angle = Math.PI / 6 + (i * Math.PI * 2) / 3
      ctx.beginPath()
      ctx.arc(w / 2, 200, 140, angle - 0.52, angle + 0.52)
      ctx.arc(w / 2, 200, 46, angle + 0.52, angle - 0.52, true)
      ctx.fill()
    }
    fitText(ctx, warning, w / 2, 430, w - 60, 92)
  },
}

export function createPictures(labels) {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [name, [x, y, w, h]] of Object.entries(CELLS)) {
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    PAINT[name](ctx, w, h, labels)
    ctx.restore()
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 8
  return texture
}
