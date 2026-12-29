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

// also the harbour's fence in the anti-aliasing demo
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

// a square metal grid over the pit
export function createGrateTexture(repeatX, repeatY) {
  const texture = drawTexture(128, 128, (ctx, size) => {
    ctx.strokeStyle = '#a9b1b8'
    ctx.lineWidth = 18
    ctx.strokeRect(0, 0, size, size)
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  return texture
}

const PICTURES = {
  cube: (ctx) => {
    ctx.strokeRect(22, 22, 56, 56)
    ctx.beginPath()
    ctx.arc(50, 50, 13, 0, Math.PI * 2)
    ctx.stroke()
  },
  laser: (ctx) => {
    ctx.fillRect(12, 47, 50, 6)
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.translate(68, 50)
      ctx.rotate((i * Math.PI) / 4)
      ctx.fillRect(7, -2.5, 15, 5)
      ctx.restore()
    }
  },
  drop: (ctx) => {
    ctx.fillRect(14, 30, 34, 7)
    ctx.fillRect(41, 30, 7, 50)
    ctx.beginPath()
    ctx.arc(66, 34, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(62, 44, 8, 22)
    ctx.fillRect(54, 47, 24, 6)
  },
  cake: (ctx) => {
    ctx.fillRect(22, 50, 56, 26)
    ctx.fillRect(47, 28, 6, 20)
    ctx.beginPath()
    ctx.arc(50, 22, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(16, 16)
    ctx.lineTo(84, 84)
    ctx.stroke()
  },
  eye: (ctx) => {
    ctx.beginPath()
    ctx.ellipse(50, 50, 34, 19, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(50, 50, 10, 0, Math.PI * 2)
    ctx.fill()
  },
}

// the lit board at the door: a big number, small pictures and even smaller rules
export function createBoardTexture({ title, rules }) {
  return drawTexture(480, 1040, (ctx, width, height) => {
    ctx.fillStyle = '#f7fbfd'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#1d2227'
    ctx.textBaseline = 'alphabetic'
    ctx.font = '300 300px Arial, sans-serif'
    ctx.fillText('07', 34, 290)
    ctx.font = 'bold 34px Arial, sans-serif'
    ctx.fillText(title, 40, 360, 400)
    ctx.font = '24px Arial, sans-serif'
    ctx.fillText('07/19', 40, 400)
    for (let i = 0; i < 19; i++) {
      ctx.fillStyle = i < 7 ? '#1d2227' : '#c3cbd1'
      ctx.fillRect(40 + i * 21, 418, 15, 20)
    }
    ctx.fillStyle = '#1d2227'
    ctx.fillRect(40, 462, 400, 3)
    Object.values(PICTURES).forEach((draw, i) => {
      ctx.save()
      ctx.translate(40 + (i % 3) * 138, 486 + Math.floor(i / 3) * 138)
      ctx.scale(1.24, 1.24)
      ctx.lineWidth = 5
      ctx.strokeStyle = ctx.fillStyle = '#1d2227'
      ctx.strokeRect(0, 0, 100, 100)
      draw(ctx)
      ctx.restore()
    })
    ctx.fillRect(40, 778, 400, 3)
    rules.forEach((rule, i) => {
      const size = 27 - i * 4
      ctx.font = `${size}px Arial, sans-serif`
      ctx.fillText(rule, 40, 818 + i * 44, 400)
    })
  })
}

// painted on the wall by someone who was here before
export function createScrawlTexture(lines) {
  return drawTexture(1024, 480, (ctx) => {
    ctx.strokeStyle = ctx.fillStyle = '#9c3d1c'
    ctx.textAlign = 'center'
    ctx.lineCap = 'round'
    lines.forEach((line, i) => {
      ctx.save()
      ctx.translate(512, 120 + i * 140)
      ctx.rotate(i ? 0.03 : -0.04)
      ctx.font = 'bold 118px "Segoe Print", "Comic Sans MS", cursive'
      ctx.fillText(line, 0, 30, 960)
      ctx.restore()
    })
    ctx.lineWidth = 13
    ctx.beginPath()
    ctx.moveTo(640, 335)
    ctx.quadraticCurveTo(700, 390, 668, 460)
    ctx.moveTo(668, 460)
    ctx.lineTo(632, 422)
    ctx.moveTo(668, 460)
    ctx.lineTo(712, 428)
    ctx.stroke()
  })
}
