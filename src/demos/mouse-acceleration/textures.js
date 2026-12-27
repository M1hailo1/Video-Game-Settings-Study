import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

function paint(width, height, draw, repeat) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(...repeat)
  }
  return texture
}

const grain = (ctx, w, h, random, count, strength) => {
  for (let i = 0; i < count; i++) {
    ctx.strokeStyle = `rgba(40, 20, 8, ${random() * strength})`
    ctx.lineWidth = 0.5 + random() * 2
    const y = random() * h
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(w * 0.3, y + random() * 10, w * 0.7, y - random() * 10, w, y)
    ctx.stroke()
  }
}

export const planks = () =>
  paint(
    1024,
    1024,
    (ctx, w, h) => {
      const random = createRandom(4)
      const rows = 9
      for (let i = 0; i < rows; i++) {
        ctx.fillStyle = `hsl(${24 + random() * 6}, 33%, ${29 + random() * 8}%)`
        ctx.fillRect(0, (i * h) / rows, w, h / rows)
      }
      grain(ctx, w, h, random, 520, 0.35)
      for (let i = 0; i < rows; i++) {
        ctx.fillStyle = 'rgba(12, 6, 3, 0.85)'
        ctx.fillRect(0, (i * h) / rows, w, 5)
        ctx.fillStyle = 'rgba(255, 210, 150, 0.12)'
        ctx.fillRect(0, (i * h) / rows + 5, w, 2)
      }
    },
    [1, 1],
  )

// one mat with its dark cloth edges, laid in two directions
export const tatami = () =>
  paint(
    1024,
    1024,
    (ctx, w, h) => {
      const random = createRandom(9)
      const mat = (x, y, wide, tall) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.fillStyle = `hsl(${62 + random() * 8}, 27%, ${50 + random() * 5}%)`
        ctx.fillRect(0, 0, wide, tall)
        const along = wide > tall
        for (let i = 0; i < 2600; i++) {
          ctx.fillStyle = `rgba(${random() < 0.5 ? '60, 58, 24' : '226, 220, 160'}, ${random() * 0.22})`
          const [px, py] = [random() * wide, random() * tall]
          const long = 8 + random() * 40
          if (along) ctx.fillRect(px, py, 1.4, Math.min(long, tall - py))
          else ctx.fillRect(px, py, Math.min(long, wide - px), 1.4)
        }
        ctx.fillStyle = '#23301f'
        if (along) {
          ctx.fillRect(0, 0, wide, 14)
          ctx.fillRect(0, tall - 14, wide, 14)
        } else {
          ctx.fillRect(0, 0, 14, tall)
          ctx.fillRect(wide - 14, 0, 14, tall)
        }
        ctx.restore()
      }
      mat(0, 0, w, h / 2)
      mat(0, h / 2, w / 2, h / 2)
      mat(w / 2, h / 2, w / 2, h / 2)
    },
    [3, 3.5],
  )

export const paper = () =>
  paint(256, 256, (ctx, w, h) => {
    const random = createRandom(2)
    ctx.fillStyle = '#efe3c8'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 420; i++) {
      ctx.strokeStyle = `rgba(${random() < 0.5 ? '160, 130, 90' : '255, 250, 235'}, 0.3)`
      ctx.lineWidth = 0.6
      const [x, y] = [random() * w, random() * h]
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + random() * 30 - 15, y + random() * 30 - 15)
      ctx.stroke()
    }
  })

export const target = () =>
  paint(512, 512, (ctx, w) => {
    const random = createRandom(7)
    const c = w / 2
    const rings = ['#d9c08c', '#2a201a', '#d9c08c', '#a8322a']
    rings.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(c, c, c * (1 - i * 0.26), 0, 7)
      ctx.fill()
    })
    // coiled straw
    for (let r = 4; r < c; r += 6) {
      ctx.strokeStyle = `rgba(50, 28, 10, ${0.2 + random() * 0.25})`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(c, c, r, 0, 7)
      ctx.stroke()
    }
  })

export const plaque = (label) =>
  paint(256, 128, (ctx, w, h) => {
    const random = createRandom(5)
    ctx.fillStyle = '#c99a5f'
    ctx.fillRect(0, 0, w, h)
    grain(ctx, w, h, random, 60, 0.3)
    ctx.strokeStyle = '#3a2114'
    ctx.lineWidth = 8
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.fillStyle = '#26150c'
    ctx.font = '700 78px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, w / 2 + 8, h * 0.54)
  })

export const scroll = (lines) =>
  paint(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#6d1f22'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#eadfc4'
    ctx.fillRect(44, 90, w - 88, h - 180)
    // a brush circle left open, painted in one go
    ctx.lineCap = 'round'
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(22, 18, 18, ${0.55 - i * 0.014})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(w / 2, 300, 112 + i * 1.5, 0.5 + i * 0.012, 6.15 - i * 0.045)
      ctx.stroke()
    }
    ctx.fillStyle = '#1a1414'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      let size = 84
      do {
        ctx.font = `italic 700 ${size}px Georgia, serif`
        size -= 3
      } while (ctx.measureText(line).width > w - 130)
      ctx.fillText(line, w / 2, 545 + i * 88)
    })
    ctx.fillStyle = '#b3282d'
    ctx.fillRect(w - 122, h - 168, 48, 48)
  })

export const night = () =>
  paint(2048, 1024, (ctx, w, h) => {
    const random = createRandom(12)
    const air = ctx.createLinearGradient(0, 0, 0, h * 0.54)
    air.addColorStop(0, '#060b1d')
    air.addColorStop(0.7, '#17315a')
    air.addColorStop(1, '#5b7ba0')
    ctx.fillStyle = air
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(230, 236, 255, ${random() ** 2})`
      const size = 0.8 + random() ** 4 * 2
      ctx.fillRect(random() * w, random() * h * 0.42, size, size)
    }
    // the horizon is at half the height, mountains fade with distance
    for (const [base, tall, color] of [
      [0.5, 90, '#3f5d86'],
      [0.505, 58, '#263f63'],
      [0.51, 34, '#122338'],
    ]) {
      const shift = random() * 9
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 8) {
        const a = (x / w) * Math.PI * 2
        const up = Math.sin(a * 5 + shift) + Math.sin(a * 11 + shift * 2) * 0.5
        ctx.lineTo(x, h * base - tall * (0.55 + up * 0.32) - random() * 3)
      }
      ctx.lineTo(w, h)
      ctx.fill()
    }
  })
