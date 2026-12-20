const PEOPLE = [
  { x: 0.34, coat: '#b5483f', hat: '#e8dfd0' },
  { x: 0.66, coat: '#3f6a8f', hat: '#d98a2b' },
]

function drawCamp(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#cbd8e6')
  sky.addColorStop(1, '#eaf0f5')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    const x = (w * (i + 0.3)) / 11.5
    const size = h * (0.3 + 0.1 * Math.sin(i * 2.7))
    for (const [color, shift] of [
      ['#4d6b5e', 0],
      ['#eef4f8', -0.12],
    ]) {
      ctx.fillStyle = color
      const width = size * (0.26 + shift)
      const bottom = h * 0.56 + size * shift
      ctx.beginPath()
      ctx.moveTo(x, h * 0.56 - size)
      ctx.lineTo(x + width, bottom)
      ctx.lineTo(x - width, bottom)
      ctx.fill()
    }
  }
  ctx.fillStyle = '#f7fafc'
  ctx.fillRect(0, h * 0.54, w, h * 0.46)

  for (const { x, coat, hat } of PEOPLE) {
    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.roundRect(w * x - h * 0.065, h * 0.44, h * 0.13, h * 0.22, h * 0.05)
    ctx.fill()
    ctx.fillStyle = '#d9a988'
    ctx.beginPath()
    ctx.arc(w * x, h * 0.385, h * 0.05, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = hat
    ctx.beginPath()
    ctx.arc(w * x, h * 0.375, h * 0.055, Math.PI, 0)
    ctx.fill()
  }
  for (const [color, size] of [
    ['#ee7a1e', 1],
    ['#ffd25c', 0.55],
  ]) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(w * 0.5, h * (0.66 - 0.2 * size))
    ctx.quadraticCurveTo(w * 0.5 + h * 0.12 * size, h * 0.64, w * 0.5, h * 0.67)
    ctx.quadraticCurveTo(w * 0.5 - h * 0.12 * size, h * 0.64, w * 0.5, h * (0.66 - 0.2 * size))
    ctx.fill()
  }
}

export function drawSubtitles(ctx, w, h, level) {
  drawCamp(ctx, w, h)
  if (level === 0) return

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const y = h * 0.84
  if (level === 1) {
    ctx.font = `500 ${h * 0.055}px Arial, sans-serif`
    ctx.fillStyle = '#ffffff'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 2
    ctx.fillText('Stop!', w / 2, y)
    ctx.shadowBlur = 0
    return
  }
  ctx.font = `700 ${h * 0.12}px Arial, sans-serif`
  const line = 'Mila: Stop!'
  const width = ctx.measureText(line).width + h * 0.1
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
  ctx.beginPath()
  ctx.roundRect((w - width) / 2, y - h * 0.095, width, h * 0.18, h * 0.02)
  ctx.fill()
  ctx.fillStyle = '#ffd166'
  ctx.fillText(line, w / 2, y)
}
