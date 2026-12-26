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

// trampled earth with sawdust and a few lost tickets
export const ground = () =>
  paint(
    1024,
    1024,
    (ctx, w, h) => {
      const random = createRandom(14)
      ctx.fillStyle = '#6b5847'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        const [x, y, radius] = [random() * w, random() * h, 40 + random() * 130]
        const color = random() < 0.5 ? '58, 46, 38' : '138, 116, 88'
        for (const ox of [-w, 0, w]) {
          for (const oy of [-h, 0, h]) {
            const spot = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, radius)
            spot.addColorStop(0, `rgba(${color}, 0.38)`)
            spot.addColorStop(1, `rgba(${color}, 0)`)
            ctx.fillStyle = spot
            ctx.fillRect(x + ox - radius, y + oy - radius, radius * 2, radius * 2)
          }
        }
      }
      for (let i = 0; i < 15000; i++) {
        const light = random()
        ctx.fillStyle = `hsla(${28 + light * 14}, 34%, ${22 + light * 48}%, ${0.15 + random() * 0.4})`
        ctx.save()
        ctx.translate(random() * w, random() * h)
        ctx.rotate(random() * 3)
        ctx.fillRect(0, 0, 1 + random() * 7, 1 + random() * 1.6)
        ctx.restore()
      }
      for (let i = 0; i < 12; i++) {
        ctx.save()
        ctx.translate(40 + random() * (w - 80), 40 + random() * (h - 80))
        ctx.rotate(random() * 6)
        ctx.fillStyle = ['#c9584a', '#d9b45c', '#6d93a5'][i % 3]
        ctx.fillRect(0, 0, 17, 9)
        ctx.restore()
      }
    },
    [14, 14],
  )

export const wood = () =>
  paint(512, 512, (ctx, w, h) => {
    const random = createRandom(3)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `rgba(90, 60, 40, ${0.05 + random() * 0.2})`
      ctx.fillRect(0, (i * h) / 4, w, h / 4)
      ctx.fillStyle = 'rgba(30, 18, 10, 0.75)'
      ctx.fillRect(0, (i * h) / 4, w, 4)
    }
    for (let i = 0; i < 260; i++) {
      ctx.strokeStyle = `rgba(60, 36, 20, ${random() * 0.28})`
      ctx.lineWidth = 0.6 + random() * 2
      const y = random() * h
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(w * 0.3, y + random() * 9, w * 0.7, y - random() * 9, w, y)
      ctx.stroke()
    }
  })

// a painted kitchen behind the tin mice
export const kitchen = () =>
  paint(1024, 512, (ctx, w, h) => {
    const wall = ctx.createLinearGradient(0, 0, 0, h)
    wall.addColorStop(0, '#2c4a5e')
    wall.addColorStop(1, '#1d3242')
    ctx.fillStyle = wall
    ctx.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        ctx.fillStyle = (x / 64 + y / 64) % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'
        ctx.fillRect(x + 1, y + 1, 62, 62)
      }
    }
    const holes = [
      [30, -28, 11],
      [70, -16, 14],
      [108, -34, 9],
      [118, -10, 10],
    ]
    const cheese = (x, y, scale) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(scale, scale)
      ctx.fillStyle = '#e8b23c'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(150, 0)
      ctx.lineTo(150, -62)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#b98322'
      for (const [cx, cy, radius] of holes) {
        ctx.beginPath()
        ctx.arc(cx + 14, cy + 6, radius * 0.7, 0, 7)
        ctx.fill()
      }
      ctx.restore()
    }
    cheese(60, 250, 1.1)
    cheese(780, 262, 1.2)
    cheese(430, 486, 1.3)
    // mouse holes along the floor
    ctx.fillStyle = '#0c151c'
    for (const x of [190, 720, 900]) {
      ctx.beginPath()
      ctx.arc(x, h - 42, 34, Math.PI, 0)
      ctx.lineTo(x + 34, h)
      ctx.lineTo(x - 34, h)
      ctx.fill()
    }
  })

export const stars = () =>
  paint(2048, 1024, (ctx, w, h) => {
    const random = createRandom(6)
    const air = ctx.createLinearGradient(0, 0, 0, h / 2)
    air.addColorStop(0, '#070a1c')
    air.addColorStop(0.62, '#1b1c42')
    air.addColorStop(1, '#5a3557')
    ctx.fillStyle = air
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 1400; i++) {
      const y = (random() * h) / 2
      ctx.fillStyle = `rgba(226, 228, 255, ${random() ** 3 * (1 - y / h)})`
      const size = 0.8 + random() ** 4 * 2
      ctx.fillRect(random() * w, y, size, size)
    }
    const [x, y] = [w * 0.17, h * 0.27]
    const glow = ctx.createRadialGradient(x, y, 14, x, y, 110)
    glow.addColorStop(0, 'rgba(240, 232, 205, 0.5)')
    glow.addColorStop(1, 'rgba(240, 232, 205, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(x - 120, y - 120, 240, 240)
    ctx.fillStyle = '#f5edd2'
    ctx.beginPath()
    ctx.arc(x, y, 21, 0, 7)
    ctx.fill()
    ctx.fillStyle = 'rgba(170, 160, 140, 0.4)'
    for (const [dx, dy, radius] of [
      [-7, -4, 5],
      [6, 5, 6],
      [4, -9, 3],
    ]) {
      ctx.beginPath()
      ctx.arc(x + dx, y + dy, radius, 0, 7)
      ctx.fill()
    }
  })

export const sign = (label, color) =>
  paint(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = '#f3d58a'
    ctx.lineWidth = 12
    ctx.strokeRect(14, 14, w - 28, h - 28)
    let size = 150
    do {
      ctx.font = `800 ${size}px "Segoe UI", sans-serif`
      size -= 4
    } while (ctx.measureText(label).width > w - 110)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
    ctx.fillText(label, w / 2 + 5, h * 0.54 + 6)
    ctx.fillStyle = '#ffeec2'
    ctx.fillText(label, w / 2, h * 0.54)
  })
