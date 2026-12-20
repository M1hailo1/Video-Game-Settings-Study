function drawGame(ctx, x, y, w, h) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x, y)
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#e58f6b')
  sky.addColorStop(1, '#f7d09a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#fff3d6'
  ctx.beginPath()
  ctx.arc(w * 0.7, h * 0.3, h * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#cf8f5a'
  ctx.fillRect(0, h * 0.55, w, h * 0.45)
  ctx.fillStyle = '#5c5552'
  ctx.beginPath()
  ctx.moveTo(w * 0.48, h * 0.55)
  ctx.lineTo(w * 0.52, h * 0.55)
  ctx.lineTo(w * 0.8, h)
  ctx.lineTo(w * 0.2, h)
  ctx.fill()
  ctx.fillStyle = '#d9622f'
  ctx.fillRect(w * 0.43, h * 0.7, w * 0.14, h * 0.13)
  ctx.fillStyle = '#23303f'
  ctx.fillRect(w * 0.445, h * 0.63, w * 0.11, h * 0.08)
  ctx.restore()
}

export function drawDisplayMode(ctx, w, h, level) {
  ctx.fillStyle = '#262e3e'
  ctx.fillRect(0, 0, w, h)

  const height = Math.min(h * 0.74, w * 0.46)
  const width = (height * 16) / 9
  const x = (w - width) / 2
  const y = h * 0.06
  ctx.fillStyle = '#11141b'
  ctx.fillRect(x - 6, y - 6, width + 12, height + 12)
  ctx.fillRect(w / 2 - width * 0.04, y + height, width * 0.08, h * 0.12)
  ctx.fillRect(w / 2 - width * 0.17, y + height + h * 0.11, width * 0.34, h * 0.03)

  if (level === 2) {
    drawGame(ctx, x, y, width, height)
    return
  }

  const wallpaper = ctx.createLinearGradient(x, y, x + width, y + height)
  wallpaper.addColorStop(0, '#173a63')
  wallpaper.addColorStop(1, '#5fa39b')
  ctx.fillStyle = wallpaper
  ctx.fillRect(x, y, width, height)

  if (level === 0) {
    const bar = height * 0.055
    const inner = width * 0.64
    const left = x + width * 0.18
    const top = y + height * 0.12
    ctx.fillStyle = '#e9ecf1'
    ctx.fillRect(left, top, inner, bar)
    ctx.fillStyle = '#e5484d'
    ctx.fillRect(left + inner - bar * 1.3, top, bar * 1.3, bar)
    drawGame(ctx, left, top + bar, inner, (inner * 9) / 16)
    ctx.fillStyle = '#141a24'
    ctx.fillRect(x, y + height * 0.94, width, height * 0.06)
    ctx.fillStyle = '#5aa9f0'
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x + width * (0.43 + i * 0.04), y + height * 0.955, height * 0.03, height * 0.03)
    }
    return
  }

  // without borders it looks like full screen, but other windows can still come on top
  drawGame(ctx, x, y, width, height)
  ctx.fillStyle = '#262d3a'
  ctx.fillRect(x + width * 0.7, y + height * 0.8, width * 0.28, height * 0.15)
  ctx.fillStyle = '#8b6fd6'
  ctx.beginPath()
  ctx.arc(x + width * 0.74, y + height * 0.875, height * 0.045, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#dfe3ea'
  ctx.fillRect(x + width * 0.78, y + height * 0.84, width * 0.09, height * 0.02)
  ctx.fillRect(x + width * 0.78, y + height * 0.885, width * 0.17, height * 0.02)
}
