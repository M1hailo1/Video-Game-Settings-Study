// everything printed or drawn on the surfaces; the material under it comes from surfaces.js

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function line(ctx, x, y, dx, dy) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + dx, y + dy)
  ctx.stroke()
}

function scratches(ctx, w, h, count, seed, colors, longest) {
  const rand = random(seed)
  for (let i = 0; i < count; i++) {
    const x = rand() * w
    const y = rand() * h
    const angle = rand() * Math.PI * 2
    const length = rand() ** 3 * longest + 6
    ctx.strokeStyle = colors[Math.floor(rand() * colors.length)]
    ctx.lineWidth = 0.6 + rand() * 1.4
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + Math.cos(angle) * length * 0.5 + rand() * 8,
      y + Math.sin(angle) * length * 0.5,
      x + Math.cos(angle) * length,
      y + Math.sin(angle) * length,
    )
    ctx.stroke()
  }
}

function drawBench(ctx, w, h) {
  scratches(ctx, w, h, 500, 4, ['rgba(35,20,10,0.55)', 'rgba(225,190,140,0.35)'], 260)
}

const ROCK_CENTRE = [900, 790]
// x, y and kind; the names come with the language
const PLACES = [
  [560, 960, 'city'],
  [1010, 880, 'city'],
  [1200, 690, 'village'],
  [800, 1070, 'village'],
  [930, 590, 'village'],
  [700, 770, 'area'],
  [1730, 750, 'area'],
  [900, 1300, 'area'],
]
const ROADS = [
  [0, 1, 2],
  [0, 3, 1],
  [4, 1],
]

// the edge of the rocks that keep the worms and the storms out
function cliff(a, scale) {
  const r =
    1 +
    0.16 * Math.sin(a * 3 + 1) +
    0.1 * Math.sin(a * 5 + 4) +
    0.045 * Math.sin(a * 11 + 2) +
    0.02 * Math.sin(a * 29) +
    0.01 * Math.sin(a * 67)
  return [
    ROCK_CENTRE[0] + Math.cos(a) * r * 540 * scale,
    ROCK_CENTRE[1] + Math.sin(a) * r * 420 * scale,
  ]
}

function rocks(ctx) {
  ctx.beginPath()
  for (let i = 0; i <= 720; i++) ctx.lineTo(...cliff((i / 720) * Math.PI * 2, 1))
  ctx.closePath()
}

function drawWorm(ctx, x, y, size) {
  ctx.lineCap = 'round'
  for (const [width, color] of [
    [0.34, '#4a2f1b'],
    [0.24, '#d9bd84'],
  ]) {
    ctx.strokeStyle = color
    ctx.lineWidth = size * width
    // three humps out of the sand, the last one is the head
    for (const [from, radius] of [
      [0, 0.3],
      [0.95, 0.42],
      [2.15, 0.6],
    ]) {
      ctx.beginPath()
      ctx.arc(x + (from + radius) * size, y, radius * size, Math.PI, from > 2 ? -0.5 : 0)
      ctx.stroke()
    }
  }
  ctx.lineCap = 'butt'
  ctx.fillStyle = '#4a2f1b'
  ctx.beginPath()
  ctx.arc(x + 3.28 * size, y - 0.29 * size, size * 0.15, 0, Math.PI * 2)
  ctx.fill()
}

function drawMap(ctx, w, h, text) {
  const ink = '#4a2f1b'
  const rand = random(12)

  for (let y = 100; y < h - 70; y += 27) {
    for (let x = 90 + rand() * 50; x < w - 130; x += 62 + rand() * 46) {
      if (Math.hypot(x - 1735, y - 410) < 215 || (y < 260 && Math.abs(x - w / 2) < 450)) continue
      const size = 15 + rand() * 13
      ctx.strokeStyle = `rgba(128,72,30,${0.35 + rand() * 0.4})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x - size, y + rand() * 12)
      ctx.quadraticCurveTo(x, y - size * 0.8, x + size * 1.3, y + 5)
      ctx.stroke()
    }
  }

  // no dunes on the rocks
  ctx.globalCompositeOperation = 'destination-out'
  rocks(ctx)
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = 'rgba(178,128,72,0.5)'
  ctx.fill()
  ctx.strokeStyle = ink
  ctx.lineWidth = 6
  ctx.stroke()
  ctx.lineWidth = 2
  for (let i = 0; i < 520; i++) {
    const a = (i / 520) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(...cliff(a, 1))
    ctx.lineTo(...cliff(a, 0.965 - rand() * 0.045))
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(74,47,27,0.3)'
  ctx.lineWidth = 1.5
  for (let x = 90; x < w; x += 118) line(ctx, x, 60, 0, h - 120)
  for (let y = 60; y < h; y += 118) line(ctx, 60, y, w - 120, 0)

  for (let i = 0; i < 26; i++) {
    const x = 640 + rand() * 340
    const y = 470 + rand() * 80
    const size = 20 + rand() * 24
    ctx.strokeStyle = ink
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(x - size, y)
    ctx.lineTo(x, y - size * 1.3)
    ctx.lineTo(x + size, y)
    ctx.stroke()
    ctx.lineWidth = 1.3
    for (let j = 1; j < 5; j++) {
      ctx.beginPath()
      ctx.moveTo(x + (size * j) / 6, y - size * 1.3 * (1 - j / 6))
      ctx.lineTo(x + (size * j) / 9, y - 2)
      ctx.stroke()
    }
  }

  ctx.setLineDash([14, 9])
  ctx.strokeStyle = '#8c2f1c'
  ctx.lineWidth = 4
  for (const road of ROADS) {
    ctx.beginPath()
    for (const place of road) ctx.lineTo(PLACES[place][0], PLACES[place][1])
    ctx.stroke()
  }
  ctx.setLineDash([])

  drawWorm(ctx, 130, 400, 74)
  drawWorm(ctx, 1290, 1330, 52)

  ctx.textBaseline = 'middle'
  // a light edge keeps the letters readable over the dunes
  const write = (words, x, y) => {
    ctx.lineJoin = 'round'
    ctx.lineWidth = 9
    ctx.strokeStyle = 'rgba(232,210,160,0.85)'
    ctx.strokeText(words, x, y)
    ctx.fillStyle = ink
    ctx.fillText(words, x, y)
  }
  PLACES.forEach(([x, y, kind], i) => {
    if (kind === 'area') {
      ctx.textAlign = 'center'
      ctx.font = 'italic 42px Georgia, serif'
      write(text.places[i], x, y)
      return
    }
    const city = kind === 'city'
    ctx.textAlign = 'left'
    ctx.font = `${city ? 'bold 42' : 'italic 31'}px Georgia, serif`
    write(text.places[i], x + 18, y - 16)
    ctx.fillStyle = '#8c2f1c'
    ctx.beginPath()
    ctx.arc(x, y, city ? 11 : 7, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.textAlign = 'center'
  ctx.font = 'italic 34px Georgia, serif'
  write(text.warning, 275, 470)
  ctx.font = 'bold 104px Georgia, serif'
  write(text.title, w / 2, 146)
  ctx.font = 'italic 38px Georgia, serif'
  write(text.subtitle, w / 2, 224)

  ctx.save()
  ctx.translate(1750, 430)
  for (let i = 0; i < 16; i++) {
    const long = i % 4 === 0 ? 150 : i % 2 === 0 ? 100 : 60
    ctx.beginPath()
    ctx.moveTo(0, -long)
    ctx.lineTo(13, -13)
    ctx.lineTo(0, 0)
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(0, -long)
    ctx.lineTo(-13, -13)
    ctx.lineTo(0, 0)
    ctx.closePath()
    ctx.lineWidth = 2
    ctx.strokeStyle = ink
    ctx.stroke()
    ctx.rotate(Math.PI / 8)
  }
  ctx.beginPath()
  ctx.arc(0, 0, 112, 0, Math.PI * 2)
  ctx.stroke()
  ctx.font = 'bold 40px Georgia, serif'
  ctx.fillText(text.north, 0, -178)
  ctx.restore()

  // the smallest print on the bench, readable only with the biggest textures
  ctx.fillStyle = 'rgba(236,217,170,0.95)'
  ctx.fillRect(1560, 930, 390, 430)
  ctx.strokeStyle = ink
  ctx.lineWidth = 3
  ctx.strokeRect(1560, 930, 390, 430)
  ctx.fillStyle = ink
  ctx.textAlign = 'left'
  PLACES.forEach(([x, y], i) => {
    ctx.font = '22px Georgia, serif'
    ctx.fillText(`${i + 1}. ${text.places[i]}`, 1590, 975 + i * 34)
    ctx.fillText(`${(x / 100).toFixed(1)} / ${(y / 100).toFixed(1)}`, 1836, 975 + i * 34)
  })
  ctx.font = '15px Georgia, serif'
  for (let i = 0; i < 5; i++) {
    ctx.fillText(
      `${40 + i * 3}° ${12 + i * 7}′ ${text.north}, ${18 + i}° ${51 - i * 4}′ ${text.east}, ${i * 125} m`,
      1590,
      1262 + i * 20,
    )
  }

  ctx.lineWidth = 4
  ctx.strokeRect(44, 44, w - 88, h - 88)
  ctx.lineWidth = 12
  ctx.setLineDash([59, 59])
  ctx.strokeRect(60, 60, w - 120, h - 120)
  ctx.setLineDash([])
}

function drawRuler(ctx, w, h) {
  ctx.fillStyle = '#1b1d20'
  const cm = (w - 80) / 20
  ctx.font = 'bold 50px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= 200; i++) {
    const x = 40 + (i * cm) / 10
    const length = i % 10 === 0 ? 92 : i % 5 === 0 ? 68 : 44
    ctx.fillRect(x - 1.25, 0, 2.5, length)
    if (i % 10 === 0) ctx.fillText(i / 10, Math.min(w - 40, Math.max(40, x)), 124)
  }
  ctx.font = '26px Arial, sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText('STAINLESS STEEL   20 cm   ±0.1 mm', 60, h - 42)
}

function dune(ctx, w, h, top, height, phase, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let x = 0; x <= w; x += 4) {
    const along = (x / w) * 1.6 + phase
    ctx.lineTo(x, top - Math.abs(Math.sin(along * Math.PI)) ** 1.6 * height)
  }
  ctx.lineTo(w, h)
  ctx.fill()
}

function drawBook(ctx, w, h) {
  // see-through, so the leather under the print still shows
  ctx.globalAlpha = 0.86
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75)
  sky.addColorStop(0, '#2a1230')
  sky.addColorStop(0.45, '#a83c1c')
  sky.addColorStop(1, '#f0a544')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1

  ctx.fillStyle = '#f7dfae'
  for (const [x, y, r] of [
    [w * 0.7, 470, 62],
    [w * 0.84, 390, 26],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  dune(ctx, w, h, 700, 90, 0.35, '#c4672a')
  // the worm rises out of the sand between two dunes
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI * (1.25 - (i / 60) * 1.0)
    const x = 270 + Math.cos(a) * 150
    const y = 720 - Math.sin(a) * 210
    ctx.fillStyle = i % 4 === 0 ? '#2c120c' : '#5a2513'
    ctx.beginPath()
    ctx.arc(x, y, 40 + i * 0.12, 0, Math.PI * 2)
    ctx.fill()
    if (i === 60) {
      ctx.fillStyle = '#160807'
      ctx.beginPath()
      ctx.arc(x + 10, y + 8, 33, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#f2d9a8'
      ctx.lineWidth = 2
      for (let j = 0; j < 20; j++) {
        const t = (j / 20) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(x + 10 + Math.cos(t) * 32, y + 8 + Math.sin(t) * 32)
        ctx.lineTo(x + 10 + Math.cos(t) * 19, y + 8 + Math.sin(t) * 19)
        ctx.stroke()
      }
    }
  }
  dune(ctx, w, h, 790, 110, 0.15, '#94431c')
  dune(ctx, w, h, 930, 120, 0.8, '#4f2012')

  // a tiny figure on the front dune, for scale
  ctx.fillStyle = '#170908'
  ctx.fillRect(332, 788, 9, 24)
  ctx.beginPath()
  ctx.arc(336.5, 783, 5, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#fbe9c4'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 170px Georgia, serif'
  ;[...'DUNE'].forEach((letter, i) => ctx.fillText(letter, w * (0.17 + i * 0.22), 190))
  ctx.font = '44px Georgia, serif'
  ctx.fillText('FRANK HERBERT', w / 2, 958)
  ctx.strokeStyle = '#fbe9c4'
  ctx.lineWidth = 4
  ctx.strokeRect(28, 28, w - 56, h - 56)
}

function drawGear(ctx, x, y, radius, teeth) {
  ctx.beginPath()
  for (let i = 0; i < teeth * 4; i++) {
    const a = ((i - 0.5) / (teeth * 4)) * Math.PI * 2
    const r = i % 4 < 2 ? radius : radius * 0.84
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.stroke()
  for (const r of [0.68, 0.24, 0.12]) {
    ctx.beginPath()
    ctx.arc(x, y, radius * r, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function drawBlueprint(ctx, w, h) {
  ctx.strokeStyle = 'rgba(210,228,255,0.2)'
  ctx.lineWidth = 1
  for (let x = 32; x < w; x += 32) line(ctx, x, 0, 0, h)
  for (let y = 32; y < h; y += 32) line(ctx, 0, y, w, 0)
  ctx.strokeStyle = ctx.fillStyle = '#dce9ff'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, w - 48, h - 48)
  ctx.lineWidth = 2
  drawGear(ctx, 330, 360, 210, 24)
  drawGear(ctx, 640, 360, 118, 13)
  ctx.setLineDash([18, 5, 4, 5])
  line(ctx, 90, 360, 720, 0)
  line(ctx, 330, 110, 0, 520)
  line(ctx, 640, 200, 0, 330)
  ctx.setLineDash([])
  ctx.font = '20px Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.fillText('310 mm', 485, 646)
  line(ctx, 330, 620, 310, 0)
  ctx.textAlign = 'left'
  ctx.fillText('z = 24', 118, 130)
  ctx.fillText('z = 13', 730, 236)
  ctx.strokeRect(740, 590, 260, 154)
  ctx.font = 'bold 24px Consolas, monospace'
  ctx.fillText('GEAR 24 / 13', 758, 624)
  ctx.font = '15px Consolas, monospace'
  ctx.fillText('SCALE 1 : 2', 758, 660)
  ctx.fillText('SHEET 7 / 12', 758, 686)
  ctx.fillText('TOLERANCE ±0.02 mm', 758, 712)
}

function drawToolbox(ctx, w, h) {
  scratches(ctx, w, h, 380, 9, ['rgba(214,208,200,0.75)', 'rgba(40,10,8,0.5)'], 150)
  // the front is wider than it's tall, so the label is squeezed here to look right there
  ctx.translate(w / 2, 0)
  ctx.scale(0.62, 1)
  ctx.translate(-w / 2, 0)
  ctx.fillStyle = '#e8e2d2'
  ctx.fillRect(312, 400, 400, 224)
  ctx.fillStyle = '#d29a1e'
  ctx.fillRect(312, 400, 400, 62)
  ctx.fillStyle = '#17181b'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 44px Arial, sans-serif'
  ctx.fillText('TOOLS No. 3', w / 2, 433)
  ctx.font = 'bold 26px Arial, sans-serif'
  ctx.fillText('MAX 25 kg', w / 2, 500)
  ctx.font = '17px Arial, sans-serif'
  ctx.fillText('Keep dry. Oil the hinges twice a year.', w / 2, 546)
  ctx.fillText('Serial 0047-2219-B', w / 2, 580)
}

function drawTin(ctx, w, h) {
  ctx.fillStyle = '#1f5a4c'
  ctx.fillRect(0, 60, w, h - 120)
  ctx.fillStyle = '#e9dcb8'
  ctx.fillRect(0, 84, w, 8)
  ctx.fillRect(0, h - 92, w, 8)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const x of [w * 0.25, w * 0.75]) {
    ctx.fillStyle = '#e9dcb8'
    ctx.beginPath()
    ctx.ellipse(x, h / 2, 205, 128, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#8f2318'
    ctx.font = 'bold 60px Georgia, serif'
    ctx.fillText('MACHINE', x, 208)
    ctx.fillText('OIL', x, 268)
    ctx.fillStyle = '#22201c'
    ctx.font = '19px Arial, sans-serif'
    ctx.fillText('for lathes, clocks and locks', x, 316)
    ctx.font = 'bold 18px Arial, sans-serif'
    ctx.fillText('500 ml', x, 344)
  }
}

function drawCrate(ctx, w, h) {
  scratches(ctx, w, h, 160, 21, ['rgba(40,24,12,0.5)', 'rgba(235,205,160,0.35)'], 140)
  ctx.fillStyle = 'rgba(30,22,16,0.82)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 150px Impact, Arial, sans-serif'
  ctx.fillText('FRAGILE', w / 2, 400)
  ctx.font = 'bold 52px Arial, sans-serif'
  ctx.fillText('THIS SIDE UP', w / 2, 540)
  ctx.font = 'bold 30px Arial, sans-serif'
  ctx.fillText('LOT 1187 / 36 pcs / 48.5 kg', w / 2, 620)
  for (const x of [w / 2 - 120, w / 2 + 120]) {
    ctx.beginPath()
    ctx.moveTo(x, 680)
    ctx.lineTo(x + 48, 742)
    ctx.lineTo(x + 18, 742)
    ctx.lineTo(x + 18, 820)
    ctx.lineTo(x - 18, 820)
    ctx.lineTo(x - 18, 742)
    ctx.lineTo(x - 48, 742)
    ctx.fill()
  }
}

function drawClock(ctx, w) {
  const middle = w / 2
  ctx.fillStyle = ctx.strokeStyle = '#1c1d22'
  for (let i = 0; i < 60; i++) {
    ctx.save()
    ctx.translate(middle, middle)
    ctx.rotate((i / 60) * Math.PI * 2)
    const major = i % 5 === 0
    ctx.fillRect(major ? -5 : -2, -480, major ? 10 : 4, major ? 46 : 26)
    ctx.restore()
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 92px Georgia, serif'
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2
    ctx.fillText(i, middle + Math.sin(a) * 370, middle - Math.cos(a) * 370)
  }
  ctx.font = 'italic 38px Georgia, serif'
  ctx.fillText('Precizija', middle, 340)
  ctx.font = '18px Arial, sans-serif'
  ctx.fillText('17 JEWELS   SHOCKPROOF', middle, 720)
  const hand = (turn, length, width) => {
    ctx.save()
    ctx.translate(middle, middle)
    ctx.rotate(turn * Math.PI * 2)
    ctx.fillRect(-width / 2, -length, width, length + 50)
    ctx.restore()
  }
  hand(10.15 / 12, 250, 22)
  hand(9 / 60, 400, 14)
  ctx.beginPath()
  ctx.arc(middle, middle, 26, 0, Math.PI * 2)
  ctx.fill()
}

export const LAYERS = {
  bench: drawBench,
  map: drawMap,
  ruler: drawRuler,
  book: drawBook,
  blueprint: drawBlueprint,
  toolbox: drawToolbox,
  tin: drawTin,
  crate: drawCrate,
  clock: drawClock,
}
