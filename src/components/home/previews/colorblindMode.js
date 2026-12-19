import {
  filterMatrix,
  gameColors,
  seenColor,
  TYPES,
  visionMatrix,
} from '../../../demos/colorblind-mode/vision.js'

const TEAMS = ['ally', 'enemy', 'ally', 'enemy', 'enemy', 'ally']
const LOOT = ['uncommon', 'rare', 'epic', 'legendary']
const NO_FILTER = filterMatrix('off')

function drawGame(ctx, w, h, colors, vision) {
  const paint = (hex) => {
    ctx.fillStyle = seenColor(hex, NO_FILTER, vision)
  }

  paint('#75904a')
  ctx.fillRect(0, 0, w, h)
  paint('#a39a86')
  ctx.fillRect(0, h * 0.36, w, h * 0.5)

  LOOT.forEach((rarity, i) => {
    const x = w * (0.2 + i * 0.2)
    const r = h * 0.07
    paint(colors[rarity])
    ctx.beginPath()
    ctx.moveTo(x, h * 0.2 - r * 1.3)
    ctx.lineTo(x + r, h * 0.2)
    ctx.lineTo(x, h * 0.2 + r * 1.3)
    ctx.lineTo(x - r, h * 0.2)
    ctx.fill()
  })

  TEAMS.forEach((team, i) => {
    const x = w * (0.1 + i * 0.16)
    const y = h * (i % 2 ? 0.62 : 0.52)
    const s = h * 0.075
    paint('#3a3d47')
    ctx.fillRect(x - s * 0.6, y + s * 1.4, s * 0.5, s * 1.5)
    ctx.fillRect(x + s * 0.1, y + s * 1.4, s * 0.5, s * 1.5)
    paint(colors[team])
    ctx.beginPath()
    ctx.roundRect(x - s * 0.8, y - s * 0.2, s * 1.6, s * 2, s * 0.5)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x, y - s * 0.9, s * 0.62, 0, Math.PI * 2)
    ctx.fill()
  })
}

// levels: Off, then one per type: the same eyes without help on the left, with swapped colors on the right
export function drawColorblindMode(ctx, w, h, level) {
  if (level === 0) {
    drawGame(ctx, w, h, gameColors('off'), visionMatrix('normal'))
    return
  }

  const type = TYPES[level - 1]
  const vision = visionMatrix(type)
  drawGame(ctx, w, h, gameColors('off'), vision)
  ctx.save()
  ctx.beginPath()
  ctx.rect(w / 2, 0, w / 2, h)
  ctx.clip()
  drawGame(ctx, w, h, gameColors(type, 'colors'), vision)
  ctx.restore()
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(w / 2 - 1, 0, 2, h)
}
