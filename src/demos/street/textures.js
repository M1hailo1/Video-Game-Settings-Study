import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

const FONT = 'Arial, sans-serif'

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

// fixed sequence, so both canvases get exactly the same street
function seeded(seed) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

// one tile is 2 x 2 m
export function brickTexture(repeatX, repeatY, hue = 12) {
  const texture = drawTexture(1024, 1024, (ctx, size) => {
    const random = seeded(7)
    ctx.fillStyle = '#4b4541'
    ctx.fillRect(0, 0, size, size)
    const rows = 24
    const columns = 8
    const w = size / columns
    const h = size / rows
    for (let row = 0; row < rows; row++) {
      for (let col = -1; col < columns; col++) {
        const x = col * w + (row % 2) * (w / 2)
        ctx.fillStyle = `hsl(${hue + random() * 8} ${28 + random() * 16}% ${24 + random() * 14}%)`
        ctx.fillRect(x + 3, row * h + 3, w - 6, h - 6)
        // the brick cut by the right edge continues on the left one
        if (x + w > size) ctx.fillRect(x - size + 3, row * h + 3, w - 6, h - 6)
      }
    }
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = random() < 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,235,215,0.1)'
      ctx.fillRect(random() * size, random() * size, 3, 3)
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  return texture
}

// how much of the mirrored street shows through: puddles are see-through, asphalt isn't
export function wetAsphaltTexture() {
  return drawTexture(1024, 1024, (ctx, size) => {
    const random = seeded(31)
    ctx.fillStyle = 'rgba(27,28,33,0.86)'
    ctx.fillRect(0, 0, size, size)
    ctx.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 46; i++) {
      const x = random() * size
      const y = random() * size
      const r = 24 + random() * 70
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(1.9, 0.6)
      const puddle = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r)
      puddle.addColorStop(0, 'rgba(0,0,0,0.42)')
      puddle.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = puddle
      ctx.fillRect(-r, -r, r * 2, r * 2)
      ctx.restore()
    }
    ctx.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 26000; i++) {
      ctx.fillStyle = random() < 0.6 ? 'rgba(0,0,0,0.25)' : 'rgba(170,175,190,0.16)'
      ctx.fillRect(random() * size, random() * size, 2, 2)
    }
  })
}

// white-hot tube with a coloured halo, drawn on black and added to the scene
export function neonTexture(width, height, color, draw) {
  return drawTexture(width, height, (ctx) => {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, width, height)
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = color
    for (const [blur, lineWidth] of [
      [60, 10],
      [24, 10],
      [0, 9],
    ]) {
      ctx.shadowBlur = blur
      ctx.lineWidth = lineWidth
      ctx.strokeStyle = color
      draw(ctx)
    }
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    draw(ctx)
  })
}

export function ramenNeon() {
  return neonTexture(1024, 320, '#ff3fa4', (ctx) => {
    ctx.font = `bold 200px ${FONT}`
    ctx.strokeText('RAMEN', 512, 165)
  })
}

export function bowlNeon() {
  return neonTexture(320, 320, '#38e8ff', (ctx) => {
    ctx.beginPath()
    ctx.moveTo(60, 160)
    ctx.lineTo(260, 160)
    ctx.arc(160, 160, 100, 0, Math.PI)
    for (const x of [115, 160, 205]) {
      ctx.moveTo(x, 130)
      ctx.bezierCurveTo(x - 25, 105, x + 25, 85, x, 55)
    }
    ctx.stroke()
  })
}

export function hotelNeon() {
  return neonTexture(220, 1024, '#ffb13b', (ctx) => {
    ctx.font = `bold 150px ${FONT}`
    'HOTEL'.split('').forEach((letter, i) => ctx.strokeText(letter, 110, 130 + i * 190))
  })
}

export function openNeon() {
  return neonTexture(512, 256, '#4dff9a', (ctx) => {
    ctx.font = `bold 110px ${FONT}`
    ctx.strokeText('24 H', 256, 132)
    ctx.strokeRect(50, 45, 412, 166)
  })
}

const MENU = [
  ['Shoyu ramen', '9.50'],
  ['Miso ramen', '10.00'],
  ['Tonkotsu ramen', '11.50'],
  ['Spicy tantanmen', '12.00'],
  ['Gyoza (6 pcs)', '5.50'],
  ['Edamame', '3.80'],
  ['Fried rice', '8.20'],
  ['Green tea', '2.00'],
]

export function menuTexture() {
  return drawTexture(768, 1024, (ctx, width, height) => {
    ctx.fillStyle = '#f5efe0'
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = '#1c1a1a'
    ctx.lineWidth = 8
    ctx.strokeRect(24, 24, width - 48, height - 48)
    ctx.fillStyle = '#1c1a1a'
    ctx.textAlign = 'center'
    ctx.font = `bold 110px ${FONT}`
    ctx.fillText('MENU', width / 2, 150)
    ctx.fillRect(80, 190, width - 160, 5)
    MENU.forEach(([name, price], i) => {
      const y = 275 + i * 82
      ctx.font = `bold 46px ${FONT}`
      ctx.textAlign = 'left'
      ctx.fillText(name, 80, y)
      ctx.textAlign = 'right'
      ctx.fillText(price, width - 80, y)
    })
    ctx.textAlign = 'center'
    ctx.font = `26px ${FONT}`
    ctx.fillText('Open every day from 11:00 to 03:00. Cash and cards accepted.', width / 2, 945)
  })
}

// the lit room behind the shop window, painted flat
export function shopTexture() {
  return drawTexture(1536, 768, (ctx, width, height) => {
    const wall = ctx.createLinearGradient(0, 0, 0, height)
    wall.addColorStop(0, '#ffd58e')
    wall.addColorStop(1, '#b8652a')
    ctx.fillStyle = wall
    ctx.fillRect(0, 0, width, height)

    for (const y of [190, 330]) {
      ctx.fillStyle = '#5a2f17'
      ctx.fillRect(60, y, width - 120, 14)
      const random = seeded(y)
      for (let x = 80; x < width - 110; x += 44) {
        const h = 50 + random() * 50
        ctx.fillStyle = `hsl(${random() * 360} 45% ${30 + random() * 35}%)`
        ctx.fillRect(x, y - h, 28, h)
        ctx.fillStyle = 'rgba(255,245,225,0.75)'
        ctx.fillRect(x + 4, y - h * 0.6, 20, h * 0.28)
      }
    }

    ctx.fillStyle = '#3d1f10'
    ctx.fillRect(0, 560, width, height - 560)
    ctx.fillStyle = '#7d4a26'
    ctx.fillRect(0, 548, width, 22)
    ctx.fillStyle = '#241410'
    for (const [x, scale] of [
      [330, 1],
      [760, 0.92],
      [1180, 1.05],
    ]) {
      ctx.beginPath()
      ctx.arc(x, 450 - 40 * scale, 48 * scale, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(x, 600, 100 * scale, 150 * scale, 0, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(x - 100 * scale, 598, 200 * scale, 170)
    }
  })
}

const DRINKS = ['#e3353f', '#2f7fe0', '#39b36b', '#f0b92c', '#f4f4f4', '#8b4fd6']

export function vendingTexture() {
  return drawTexture(512, 1024, (ctx, width, height) => {
    ctx.fillStyle = '#e9f3ff'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#1461c9'
    ctx.fillRect(0, 0, width, 120)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = `bold 78px ${FONT}`
    ctx.fillText('DRINKS', width / 2, 88)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 36 + col * 75
        const y = 155 + row * 150
        ctx.fillStyle = DRINKS[(row * 5 + col) % DRINKS.length]
        ctx.fillRect(x, y, 48, 88)
        ctx.fillStyle = 'rgba(20,20,30,0.75)'
        ctx.fillRect(x + 8, y + 30, 32, 16)
        ctx.font = `bold 21px ${FONT}`
        ctx.fillText('1.50', x + 24, y + 116)
      }
      ctx.fillRect(20, 155 + row * 150 + 124, width - 40, 5)
    }
    ctx.fillStyle = '#16181f'
    ctx.fillRect(60, 830, width - 120, 120)
  })
}

const POSTERS = [
  { back: '#f2e3c4', ink: '#b3202a', title: 'NIGHT', sub: 'TRAIN', line: 'A film by nobody' },
  { back: '#14233f', ink: '#ffd34d', title: 'MOON', sub: 'PARK', line: 'Live music, Friday 21:00' },
  { back: '#e8e8ea', ink: '#15161a', title: 'ROBOT', sub: 'WARS', line: 'In cinemas this winter' },
]

export function posterTexture(index) {
  const { back, ink, title, sub, line } = POSTERS[index]
  return drawTexture(512, 768, (ctx, width, height) => {
    ctx.fillStyle = back
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = ink
    if (index === 2) {
      ctx.fillRect(156, 110, 200, 160)
      ctx.fillRect(176, 290, 160, 150)
      ctx.fillStyle = back
      ctx.fillRect(190, 160, 45, 45)
      ctx.fillRect(277, 160, 45, 45)
      ctx.fillStyle = ink
    } else {
      ctx.beginPath()
      ctx.arc(256, 270, 160, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = back
      if (index === 1) {
        ctx.beginPath()
        ctx.arc(320, 230, 140, 0, Math.PI * 2)
        ctx.fill()
      } else {
        for (let y = 150; y < 430; y += 34) ctx.fillRect(80, y, 352, 10)
      }
      ctx.fillStyle = ink
    }
    ctx.textAlign = 'center'
    ctx.font = `bold 118px ${FONT}`
    ctx.fillText(title, 256, 560)
    ctx.fillText(sub, 256, 660)
    ctx.font = `bold 26px ${FONT}`
    ctx.fillText(line, 256, 715)
  })
}

export function shutterTexture() {
  return drawTexture(512, 512, (ctx, size) => {
    for (let y = 0; y < size; y += 32) {
      const slat = ctx.createLinearGradient(0, y, 0, y + 32)
      slat.addColorStop(0, '#8d9299')
      slat.addColorStop(0.8, '#5d6168')
      slat.addColorStop(1, '#24262a')
      ctx.fillStyle = slat
      ctx.fillRect(0, y, size, 32)
    }
    ctx.fillStyle = '#d7dade'
    ctx.textAlign = 'center'
    ctx.font = `bold 60px ${FONT}`
    ctx.fillText('NO PARKING', 256, 270)
  })
}

export function awningTexture() {
  return drawTexture(1024, 64, (ctx, width, height) => {
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? '#f3ede2' : '#a51f2a'
      ctx.fillRect((i * width) / 24, 0, width / 24 + 1, height)
    }
  })
}
