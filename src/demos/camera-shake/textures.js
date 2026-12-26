import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

function paint(width, height, draw, { color = true, repeat = false } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace
  texture.anisotropy = 8
  if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

// broken facets of stone. Everything near an edge is drawn on both sides, so it repeats
function drawRock(ctx, size, height) {
  const random = createRandom(8)
  ctx.fillStyle = height ? '#777' : '#6d6157'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 620; i++) {
    const [x, y] = [random() * size, random() * size]
    const radius = 14 + random() ** 2 * 85
    const corners = 4 + Math.floor(random() * 4)
    const turn = random() * 6
    const shape = Array.from({ length: corners }, (_, k) => {
      const angle = turn + (k / corners) * Math.PI * 2
      const reach = radius * (0.55 + random() * 0.45)
      return [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.7]
    })
    const [shade, tint, angle] = [random(), random(), random() * 6]
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const [cx, cy] = [x + ox, y + oy]
        if (cx < -radius || cx > size + radius || cy < -radius || cy > size + radius) continue
        const [dx, dy] = [Math.cos(angle) * radius, Math.sin(angle) * radius]
        const light = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy)
        const tone = (value) =>
          height
            ? `rgba(${value * 2.5}, ${value * 2.5}, ${value * 2.5}, 0.6)`
            : `hsla(${22 + tint * 16}, ${9 + tint * 10}%, ${value * 0.62}%, 0.5)`
        light.addColorStop(0, tone(50 + shade * 34))
        light.addColorStop(1, tone(30 + shade * 30))
        ctx.fillStyle = light
        ctx.beginPath()
        shape.forEach(([px, py]) => ctx.lineTo(cx + px, cy + py))
        ctx.fill()
      }
    }
  }
  for (let i = 0; i < 16000; i++) {
    const shade = random() < 0.55 ? 0 : 255
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${random() * 0.13})`
    const wide = 1 + random() * 2.5
    ctx.fillRect(random() * size, random() * size, wide, wide)
  }
}

export const rock = () => ({
  map: paint(1024, 1024, (ctx, size) => drawRock(ctx, size, false), { repeat: true }),
  bumpMap: paint(1024, 1024, (ctx, size) => drawRock(ctx, size, true), {
    color: false,
    repeat: true,
  }),
})

export const timber = () =>
  paint(
    512,
    512,
    (ctx, w, h) => {
      const random = createRandom(3)
      ctx.fillStyle = '#8a6848'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 420; i++) {
        const dark = random() < 0.62
        ctx.strokeStyle = `rgba(${dark ? '34, 21, 12' : '216, 178, 130'}, ${random() * 0.26})`
        ctx.lineWidth = 0.6 + random() * 2.6
        const y = random() * h
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.bezierCurveTo(w * 0.3, y + random() * 12, w * 0.7, y - random() * 12, w, y)
        ctx.stroke()
      }
      for (let i = 0; i < 6; i++) {
        const [x, y] = [random() * w, random() * h]
        for (let ring = 5; ring > 0; ring--) {
          ctx.strokeStyle = `rgba(30, 18, 10, ${0.5 - ring * 0.07})`
          ctx.lineWidth = 2.4
          ctx.beginPath()
          ctx.ellipse(x, y, ring * 5.5, ring * 3, 0, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
    },
    { repeat: true },
  )

export const speck = () =>
  paint(32, 32, (ctx, w) => {
    const soft = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    soft.addColorStop(0, '#fff')
    soft.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = soft
    ctx.fillRect(0, 0, w, w)
  })

// a painted board, the text shrinks until it fits
export const board = (lines, warning) =>
  paint(1024, 512, (ctx, w, h) => {
    const random = createRandom(4)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = warning
        ? `hsl(43, 66%, ${43 + random() * 7}%)`
        : `hsl(30, 26%, ${28 + random() * 8}%)`
      ctx.fillRect(0, i * 128, w, 124)
    }
    const ink = warning ? '#1d1509' : '#efe6d2'
    ctx.strokeStyle = ctx.fillStyle = ink
    ctx.lineWidth = 12
    ctx.strokeRect(26, 26, w - 52, h - 52)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      let size = lines.length > 1 ? 170 : 230
      do {
        ctx.font = `700 ${size}px "Segoe UI", sans-serif`
        size -= 4
      } while (ctx.measureText(line).width > w - 150)
      ctx.fillText(line, w / 2, lines.length > 1 ? h * (0.31 + i * 0.39) : h * 0.52)
    })
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = `rgba(30, 20, 12, ${random() * 0.34})`
      const wide = 1 + random() * 4
      ctx.fillRect(random() * w, random() * h, wide, wide)
    }
  })
