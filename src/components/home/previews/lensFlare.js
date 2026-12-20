// [place on the line from the sun (0) through the center (1), size, color]
const GHOSTS = [
  [0.45, 0.035, '255,170,90'],
  [0.7, 0.07, '130,210,130'],
  [1.25, 0.1, '110,170,255'],
  [1.5, 0.045, '230,120,230'],
  [1.8, 0.15, '110,200,180'],
]

function drawSea(ctx, w, h, sunX, sunY) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62)
  sky.addColorStop(0, '#2b2f5c')
  sky.addColorStop(1, '#e08a5a')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#fff6dd'
  ctx.beginPath()
  ctx.arc(sunX, sunY, h * 0.055, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#26304f'
  ctx.fillRect(0, h * 0.62, w, h * 0.38)
  ctx.fillStyle = 'rgba(255,200,140,0.55)'
  for (let i = 0; i < 9; i++) {
    const width = w * (0.05 + 0.02 * ((i * 5) % 4))
    ctx.fillRect(sunX - width / 2, h * (0.64 + i * 0.038), width, h * 0.01)
  }

  ctx.fillStyle = '#141829'
  ctx.beginPath()
  ctx.moveTo(w * 0.6, h * 0.7)
  ctx.lineTo(w * 0.82, h * 0.7)
  ctx.lineTo(w * 0.78, h * 0.76)
  ctx.lineTo(w * 0.64, h * 0.76)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(w * 0.71, h * 0.36)
  ctx.lineTo(w * 0.81, h * 0.68)
  ctx.lineTo(w * 0.71, h * 0.68)
  ctx.fill()
  ctx.fillRect(w * 0.7, h * 0.34, w * 0.006, h * 0.38)
}

export function drawLensFlare(ctx, w, h, level) {
  const sunX = w * 0.27
  const sunY = h * 0.3
  drawSea(ctx, w, h, sunX, sunY)
  if (level === 0) return

  ctx.globalCompositeOperation = 'lighter'
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, h * 0.6)
  glow.addColorStop(0, 'rgba(255,220,160,0.75)')
  glow.addColorStop(0.3, 'rgba(255,180,110,0.22)')
  glow.addColorStop(1, 'rgba(255,160,90,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(255,235,195,0.35)'
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6 + 0.2
    const length = h * (i % 2 ? 0.26 : 0.42)
    const side = angle + Math.PI / 2
    ctx.beginPath()
    ctx.moveTo(sunX + Math.cos(side) * h * 0.012, sunY + Math.sin(side) * h * 0.012)
    ctx.lineTo(sunX + Math.cos(angle) * length, sunY + Math.sin(angle) * length)
    ctx.lineTo(sunX - Math.cos(side) * h * 0.012, sunY - Math.sin(side) * h * 0.012)
    ctx.fill()
  }

  for (const [place, size, color] of GHOSTS) {
    ctx.fillStyle = `rgba(${color},0.22)`
    ctx.strokeStyle = `rgba(${color},0.35)`
    ctx.beginPath()
    ctx.arc(sunX + (w / 2 - sunX) * place, sunY + (h / 2 - sunY) * place, h * size, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}
