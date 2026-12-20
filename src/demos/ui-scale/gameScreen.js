export const WIDTH = 1920
export const HEIGHT = 1080
export const SMALLEST_TEXT = 20 // px at 100%

const FONT = 'Arial, sans-serif'
const ICONS = ['#b9c4d0', '#e0566b', '#d8b878', '#a98a5c', '#f0913a', '#c98f52']

function drawWorld(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 620)
  sky.addColorStop(0, '#5b8fc7')
  sky.addColorStop(1, '#f3d9ae')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.fillStyle = '#fff3d0'
  ctx.beginPath()
  ctx.arc(640, 420, 60, 0, Math.PI * 2)
  ctx.fill()

  for (const [color, base, height, length, shift] of [
    ['#8fa3b8', 600, 170, 260, 0.4],
    ['#6d8b7c', 660, 90, 340, 2.1],
    ['#5f8a4f', 740, 45, 420, 0.9],
  ]) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, HEIGHT)
    for (let x = 0; x <= WIDTH; x += 20) {
      ctx.lineTo(x, base - height * Math.abs(Math.sin(x / length + shift)))
    }
    ctx.lineTo(WIDTH, HEIGHT)
    ctx.fill()
  }

  // a road to the inn
  ctx.fillStyle = '#c9ab78'
  ctx.beginPath()
  ctx.moveTo(760, 1080)
  ctx.quadraticCurveTo(820, 860, 700, 760)
  ctx.lineTo(740, 760)
  ctx.quadraticCurveTo(960, 860, 1180, 1080)
  ctx.fill()
  ctx.fillStyle = '#d8c5a0'
  ctx.fillRect(560, 600, 230, 160)
  ctx.fillStyle = '#8c4a38'
  ctx.beginPath()
  ctx.moveTo(535, 605)
  ctx.lineTo(675, 500)
  ctx.lineTo(815, 605)
  ctx.fill()
  ctx.fillStyle = '#5a3d2b'
  ctx.fillRect(700, 680, 46, 80)
  ctx.fillStyle = '#ffdf8a'
  ctx.fillRect(590, 650, 40, 40)

  // the player's character from behind
  ctx.fillStyle = '#3d3a52'
  ctx.fillRect(900, 900, 34, 110)
  ctx.fillRect(946, 900, 34, 110)
  ctx.fillStyle = '#7a3b3b'
  ctx.beginPath()
  ctx.roundRect(880, 740, 120, 180, 30)
  ctx.fill()
  ctx.fillStyle = '#4a3020'
  ctx.beginPath()
  ctx.arc(940, 700, 42, 0, Math.PI * 2)
  ctx.fill()
}

// draws the game with its interface at the given scale (1 = 100%)
// and returns the share of the picture that the interface covers
export function drawGameScreen(ctx, scale, texts) {
  const px = (value) => value * scale
  let covered = 0
  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  drawWorld(ctx)
  ctx.textBaseline = 'top'

  const panel = (x, y, w, h) => {
    ctx.fillStyle = 'rgba(14, 17, 25, 0.86)'
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, px(8))
    ctx.fill()
    covered += w * h
  }
  const write = (text, x, y, size = SMALLEST_TEXT, color = '#e9ecf2', weight = 400) => {
    ctx.font = `${weight} ${px(size)}px ${FONT}`
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
  }
  const wrap = (text, x, y, width) => {
    ctx.font = `400 ${px(SMALLEST_TEXT)}px ${FONT}`
    let line = ''
    let top = y
    for (const word of text.split(' ')) {
      if (line && ctx.measureText(`${line} ${word}`).width > width) {
        write(line, x, top)
        top += px(27)
        line = word
      } else line = line ? `${line} ${word}` : word
    }
    write(line, x, top)
  }

  // health and stamina
  panel(30, 30, px(330), px(74))
  for (const [color, fill, y] of [
    ['#d9485a', 0.78, 16],
    ['#54b36a', 0.55, 44],
  ]) {
    ctx.fillStyle = '#2b303d'
    ctx.fillRect(30 + px(16), 30 + px(y), px(298), px(14))
    ctx.fillStyle = color
    ctx.fillRect(30 + px(16), 30 + px(y), px(298 * fill), px(14))
  }

  ctx.font = `400 ${px(SMALLEST_TEXT)}px ${FONT}`
  const hintWidth = ctx.measureText(texts.hint).width + px(28)
  panel(30, 42 + px(74), hintWidth, px(42))
  write(texts.hint, 30 + px(14), 42 + px(74 + 11))

  const questWidth = px(400)
  const questX = WIDTH - 30 - questWidth
  panel(questX, 30, questWidth, px(148))
  write(texts.quest, questX + px(18), 30 + px(14), SMALLEST_TEXT, '#e8b84a')
  write(texts.questName, questX + px(18), 30 + px(42), 26, '#ffffff', 700)
  texts.steps.forEach((step, i) => {
    write(`• ${step}`, questX + px(18), 30 + px(80 + i * 29))
  })

  const [bagWidth, bagHeight] = [px(680), px(292)]
  const bagX = WIDTH - 30 - bagWidth
  const bagY = HEIGHT - 30 - bagHeight
  panel(bagX, bagY, bagWidth, bagHeight)
  write(texts.inventory, bagX + px(18), bagY + px(14), 26, '#ffffff', 700)
  texts.items.forEach((item, i) => {
    const y = bagY + px(56 + i * 37)
    if (i === 0) {
      ctx.fillStyle = 'rgba(232, 184, 74, 0.25)'
      ctx.fillRect(bagX + px(10), y, px(270), px(35))
    }
    ctx.fillStyle = ICONS[i]
    ctx.fillRect(bagX + px(18), y + px(6), px(23), px(23))
    write(item, bagX + px(52), y + px(8))
  })
  const detailX = bagX + px(304)
  write(texts.itemName, detailX, bagY + px(58), 26, '#e8b84a', 700)
  texts.stats.forEach((stat, i) =>
    write(stat, detailX, bagY + px(98 + i * 28), undefined, '#b9d0ea'),
  )
  wrap(texts.about, detailX, bagY + px(194), px(358))

  return covered / (WIDTH * HEIGHT)
}
