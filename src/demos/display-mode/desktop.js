import { CanvasTexture, SRGBColorSpace } from 'three'

const FONT = 'Segoe UI, Arial, sans-serif'

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  draw(ctx, width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.userData.redraw = (next) => {
    next(ctx, width, height)
    texture.needsUpdate = true
  }
  return texture
}

function rounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

const ICONS = ['#f2c14e', '#4fa3e0', '#68b684', '#d96459']

export function wallpaper() {
  return canvasTexture(1920, 1080, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, w, h)
    sky.addColorStop(0, '#173a63')
    sky.addColorStop(0.6, '#2c6e8f')
    sky.addColorStop(1, '#79b8a6')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    for (const [x, y, r] of [
      [1500, 250, 420],
      [1250, 980, 520],
      [420, 900, 380],
    ]) {
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ICONS.forEach((color, i) => {
      rounded(ctx, 40, 40 + i * 130, 72, 72, 12, color)
      rounded(ctx, 36, 122 + i * 130, 80, 12, 6, 'rgba(255,255,255,0.75)')
    })
  })
}

export function taskbar() {
  return canvasTexture(1920, 56, (ctx, w, h) => {
    ctx.fillStyle = '#141a24'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#5aa9f0'
    for (const [x, y] of [
      [796, 15],
      [811, 15],
      [796, 30],
      [811, 30],
    ]) {
      ctx.fillRect(x, y, 12, 12)
    }
    ;['#e07a3f', ...ICONS].forEach((color, i) => {
      rounded(ctx, 850 + i * 54, 12, 32, 32, 7, color)
    })
    // the line under an icon marks a running app: the game and the browser
    ctx.fillStyle = '#5aa9f0'
    ctx.fillRect(856, 48, 20, 4)
    ctx.fillRect(964, 48, 20, 4)
    ctx.fillStyle = '#fff'
    ctx.font = `22px ${FONT}`
    ctx.textAlign = 'right'
    ctx.fillText('21:47', w - 24, 36)
  })
}

export function browser(texts) {
  return canvasTexture(1000, 680, (ctx, w, h) => {
    ctx.fillStyle = '#f4f5f7'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#d5dae2'
    ctx.fillRect(0, 0, w, 96)
    rounded(ctx, 14, 10, 260, 40, 8, '#f4f5f7')
    rounded(ctx, 100, 54, 760, 34, 17, '#fff')
    ctx.fillStyle = '#4b5361'
    ctx.font = `20px ${FONT}`
    ctx.fillText(texts.tab, 30, 37)
    ctx.fillText('wiki.example/bosses', 124, 78)
    ctx.font = `24px ${FONT}`
    ctx.fillText('✕', w - 38, 36)

    ctx.fillStyle = '#1c222c'
    ctx.font = `bold 44px ${FONT}`
    ctx.fillText(texts.heading, 60, 178)
    rounded(ctx, 640, 210, 300, 220, 10, '#c98f5a')
    ctx.fillStyle = '#7b4a2a'
    ctx.beginPath()
    ctx.moveTo(660, 430)
    ctx.lineTo(760, 270)
    ctx.lineTo(830, 360)
    ctx.lineTo(870, 310)
    ctx.lineTo(930, 430)
    ctx.fill()
    ctx.fillStyle = '#b4bbc7'
    for (let i = 0; i < 11; i++) {
      const width = (i < 6 ? 540 : 880) - ((i * 67) % 140)
      ctx.fillRect(60, 222 + i * 40, width, 14)
    }
  })
}

export function titleBar(text) {
  return canvasTexture(600, 64, (ctx, w, h) => {
    ctx.fillStyle = '#e9ecf1'
    ctx.fillRect(0, 0, w, h)
    rounded(ctx, 16, 16, 32, 32, 7, '#e07a3f')
    ctx.fillStyle = '#252b36'
    ctx.font = `28px ${FONT}`
    ctx.fillText(text, 64, 42)
  })
}

export function windowButtons() {
  return canvasTexture(240, 64, (ctx, w, h) => {
    ctx.fillStyle = '#e9ecf1'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#252b36'
    ctx.font = `30px ${FONT}`
    ctx.textAlign = 'center'
    ;['–', '☐', '✕'].forEach((sign, i) => ctx.fillText(sign, 40 + i * 80, 43))
  })
}

export function notification(texts) {
  return canvasTexture(520, 150, (ctx, w, h) => {
    rounded(ctx, 0, 0, w, h, 14, '#262d3a')
    rounded(ctx, 22, 35, 80, 80, 40, '#8b6fd6')
    ctx.fillStyle = '#fff'
    ctx.font = `bold 40px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText('M', 62, 89)
    ctx.textAlign = 'left'
    ctx.font = `bold 30px ${FONT}`
    ctx.fillText('Mia', 126, 66)
    ctx.fillStyle = '#c6ccd8'
    ctx.font = `28px ${FONT}`
    ctx.fillText(texts.message, 126, 106)
  })
}

// the second monitor: a chat, and a video that keeps playing whatever the game does
export function drawSecondScreen(ctx, w, h, texts, seconds) {
  ctx.fillStyle = '#20242e'
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#171a22'
  ctx.fillRect(0, 0, w, h * 0.5)
  const hue = (seconds * 12) % 360
  rounded(ctx, 40, 30, w - 80, h * 0.5 - 90, 8, `hsl(${hue} 45% 35%)`)
  ctx.fillStyle = `hsl(${(hue + 60) % 360} 70% 65%)`
  ctx.beginPath()
  ctx.arc(
    w / 2 + Math.sin(seconds * 1.3) * w * 0.28,
    h * 0.22 - Math.abs(Math.cos(seconds * 2.6)) * 50 + 20,
    34,
    0,
    Math.PI * 2,
  )
  ctx.fill()
  ctx.fillStyle = '#4a5160'
  ctx.fillRect(40, h * 0.5 - 40, w - 80, 8)
  ctx.fillStyle = '#e5484d'
  ctx.fillRect(40, h * 0.5 - 40, (w - 80) * ((seconds / 60) % 1), 8)

  ctx.font = `30px ${FONT}`
  texts.chat.forEach((line, i) => {
    const mine = i % 2 === 1
    const width = Math.min(ctx.measureText(line).width + 44, w - 80)
    const y = h * 0.5 + 32 + i * 76
    rounded(ctx, mine ? w - 40 - width : 40, y, width, 58, 16, mine ? '#4c6ef5' : '#343b4a')
    ctx.fillStyle = '#fff'
    ctx.fillText(line, (mine ? w - 40 - width : 40) + 22, y + 40)
  })
}
