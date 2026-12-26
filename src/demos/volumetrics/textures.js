import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three'
import { createRandom } from '../difficulty/fight.js'

function paint(width, height, draw, { color = true, repeat } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace
  texture.anisotropy = 8
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(...repeat)
  }
  return texture
}

function grain(ctx, w, h, random, count, strength) {
  for (let i = 0; i < count; i++) {
    const shade = random() < 0.5 ? 0 : 255
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${random() * strength})`
    const size = 1 + random() * 2.5
    ctx.fillRect(random() * w, random() * h, size, size)
  }
}

// soft patches, drawn again on the other side so the texture can repeat
function blotches(ctx, w, h, random, count, [small, big], color) {
  for (let i = 0; i < count; i++) {
    const [x, y, radius] = [random() * w, random() * h, small + random() * (big - small)]
    for (const ox of [-w, 0, w]) {
      for (const oy of [-h, 0, h]) {
        if (Math.abs(x + ox - w / 2) > w / 2 + radius) continue
        if (Math.abs(y + oy - h / 2) > h / 2 + radius) continue
        const spot = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, radius)
        spot.addColorStop(0, `rgba(${color}, ${0.5})`)
        spot.addColorStop(1, `rgba(${color}, 0)`)
        ctx.fillStyle = spot
        ctx.fillRect(x + ox - radius, y + oy - radius, radius * 2, radius * 2)
      }
    }
  }
}

function crack(ctx, w, h, random) {
  let [x, y] = [random() * w, random() * h]
  ctx.lineWidth = 0.8 + random() * 1.4
  ctx.beginPath()
  ctx.moveTo(x, y)
  for (let k = 0; k < 16; k++) {
    x += (random() - 0.5) * 34
    y += random() * 26
    ctx.lineTo(x, y)
  }
  ctx.stroke()
}

// the color and the height are drawn from the same random numbers, so they line up
export function plaster(color, seed, repeat) {
  const draw = (height) => (ctx, w, h) => {
    const random = createRandom(seed)
    ctx.fillStyle = height ? '#a0a0a0' : color
    ctx.fillRect(0, 0, w, h)
    blotches(ctx, w, h, random, 26, [60, 230], height ? '150, 150, 150' : '48, 38, 30')
    blotches(ctx, w, h, random, 18, [50, 170], height ? '175, 175, 175' : '214, 196, 168')
    grain(ctx, w, h, random, 26000, height ? 0.2 : 0.09)
    ctx.strokeStyle = height ? '#303030' : 'rgba(40, 30, 24, 0.55)'
    for (let i = 0; i < 9; i++) crack(ctx, w, h, random)
    for (let i = 0; i < 2; i++) {
      const [x, y] = [w * (0.25 + i * 0.45), h * (0.2 + random() * 0.6)]
      ctx.save()
      ctx.beginPath()
      for (let k = 0; k < 40; k++) {
        const angle = (k / 40) * Math.PI * 2
        const radius = 46 + Math.sin(angle * 3 + i) * 14 + random() * 13
        ctx.lineTo(x + Math.cos(angle) * radius * 1.5, y + Math.sin(angle) * radius)
      }
      ctx.closePath()
      ctx.clip()
      ctx.fillStyle = height ? '#303030' : '#4a3d34'
      ctx.fillRect(0, 0, w, h)
      for (let row = 0; row < 86; row++) {
        for (let k = -1; k < 36; k++) {
          ctx.fillStyle = height ? '#666' : `hsl(${12 + random() * 8}, 32%, ${28 + random() * 10}%)`
          ctx.fillRect(k * 30 + (row % 2) * 15, row * 12, 28, 10)
        }
      }
      ctx.restore()
    }
  }
  return {
    map: paint(1024, 1024, draw(false), { repeat }),
    bumpMap: paint(1024, 1024, draw(true), { color: false, repeat }),
  }
}

const ROWS = 24
const COLUMNS = 16

function stones(random, w, h, each) {
  const [width, height] = [w / COLUMNS, h / ROWS]
  for (let row = 0; row < ROWS; row++) {
    for (let i = 0; i < COLUMNS; i++) {
      const x = (i + (row % 2) * 0.5) * width + (random() - 0.5) * 5
      const y = row * height + (random() - 0.5) * 3
      const size = [width - 5 - random() * 5, height - 4 - random() * 3]
      const shade = random()
      // the last stone of every other row continues on the left edge
      each(x, y, size, shade)
      if (x + width > w) each(x - w, y, size, shade)
    }
  }
}

// old cobblestones after the rain. Water lies in the gaps and in shallow puddles
export function cobbles(repeat) {
  const layer = (kind) => (ctx, w, h) => {
    const random = createRandom(31)
    ctx.fillStyle = { color: '#1d1c1d', height: '#101010', rough: '#404040' }[kind]
    ctx.fillRect(0, 0, w, h)
    stones(random, w, h, (x, y, [sw, sh], shade) => {
      const middle = [x + sw / 2, y + sh / 2]
      const top = ctx.createRadialGradient(...middle, 2, ...middle, sw * 0.62)
      if (kind === 'color') {
        top.addColorStop(0, `hsl(${220 + shade * 30}, 6%, ${32 + shade * 15}%)`)
        top.addColorStop(1, `hsl(${220 + shade * 30}, 7%, ${20 + shade * 9}%)`)
      } else if (kind === 'height') {
        top.addColorStop(0, `hsl(0, 0%, ${74 + shade * 18}%)`)
        top.addColorStop(1, `hsl(0, 0%, ${34 + shade * 14}%)`)
      } else {
        top.addColorStop(0, `hsl(0, 0%, ${52 + shade * 22}%)`)
        top.addColorStop(1, `hsl(0, 0%, ${38 + shade * 10}%)`)
      }
      ctx.fillStyle = top
      ctx.beginPath()
      ctx.roundRect(x, y, sw, sh, 9)
      ctx.fill()
    })
    if (kind !== 'height') grain(ctx, w, h, random, 9000, 0.1)
    const wet = createRandom(77)
    const water = { color: '12, 14, 18', height: '40, 40, 40', rough: '20, 20, 20' }[kind]
    blotches(ctx, w, h, wet, 7, [90, 210], water)
    blotches(ctx, w, h, createRandom(77), 7, [90, 210], water)
  }
  return {
    map: paint(1024, 1024, layer('color'), { repeat }),
    bumpMap: paint(1024, 1024, layer('height'), { color: false, repeat }),
    roughnessMap: paint(1024, 1024, layer('rough'), { color: false, repeat }),
  }
}

export function planks(color, seed, count = 5) {
  return paint(512, 512, (ctx, w, h) => {
    const random = createRandom(seed)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 260; i++) {
      ctx.strokeStyle = `rgba(${random() < 0.6 ? '25, 16, 10' : '210, 180, 140'}, ${random() * 0.22})`
      const y = random() * h
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(w * 0.3, y + random() * 9, w * 0.6, y - random() * 9, w, y)
      ctx.stroke()
    }
    for (let i = 0; i < count; i++) {
      const y = (i * h) / count
      ctx.fillStyle = `rgba(0, 0, 0, ${random() * 0.22})`
      ctx.fillRect(0, y, w, h / count)
      ctx.fillStyle = 'rgba(12, 8, 5, 0.85)'
      ctx.fillRect(0, y, w, 5)
      for (const x of [16, w - 22]) ctx.fillRect(x, y + h / count / 2, 6, 6)
    }
  })
}

export function clockFace() {
  return paint(512, 512, (ctx, w) => {
    ctx.translate(w / 2, w / 2)
    ctx.fillStyle = '#ffe6ae'
    ctx.beginPath()
    ctx.arc(0, 0, w / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#231a12'
    for (let i = 0; i < 12; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 6)
      ctx.fillRect(-8, -232, 16, i % 3 ? 34 : 60)
      ctx.restore()
    }
    // a minute to midnight
    for (const [angle, length, width] of [
      [-0.01, 120, 22],
      [-0.105, 190, 13],
    ]) {
      ctx.save()
      ctx.rotate(angle)
      ctx.fillRect(-width / 2, -length, width, length + 22)
      ctx.restore()
    }
  })
}

export function nightSky() {
  return paint(2048, 1024, (ctx, w, h) => {
    const random = createRandom(6)
    const air = ctx.createLinearGradient(0, 0, 0, h / 2)
    air.addColorStop(0, '#050914')
    air.addColorStop(1, '#16233e')
    ctx.fillStyle = air
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(215, 226, 255, ${random() ** 3})`
      const size = 0.8 + random() ** 4 * 2.2
      ctx.fillRect(random() * w, (random() * h) / 2, size, size)
    }
  })
}

function fit(ctx, text, width, size, font) {
  do {
    ctx.font = `700 ${size}px ${font}`
    size -= 4
  } while (ctx.measureText(text).width > width)
}

export function board(lines) {
  return paint(1024, 512, (ctx, w, h) => {
    const random = createRandom(4)
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = `hsl(30, 26%, ${30 + random() * 9}%)`
      ctx.fillRect(0, i * 128, w, 124)
    }
    grain(ctx, w, h, random, 9000, 0.14)
    ctx.fillStyle = '#efe9dc'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      fit(ctx, line, w - 90, 190, '"Segoe UI", sans-serif')
      ctx.fillText(line, w / 2, h * (0.29 + i * 0.43))
    })
    // paint worn off by the weather
    ctx.globalCompositeOperation = 'multiply'
    grain(ctx, w, h, random, 7000, 0.4)
  })
}

export function writing(text) {
  return paint(2048, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    fit(ctx, text, w - 60, 190, '"Segoe Print", "Comic Sans MS", cursive')
    ctx.fillText(text, w / 2, h * 0.52)
  })
}
