const SCALES = [0.65, 1, 1.6]

export function drawUiScale(ctx, w, h, level) {
  ctx.fillStyle = '#6f6a85'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#5a4636'
  ctx.fillRect(w * 0.12, h * 0.86, w * 0.76, h * 0.14)

  const tv = { x: w * 0.1, y: h * 0.08, w: w * 0.8, h: h * 0.72 }
  ctx.fillStyle = '#0d0e11'
  ctx.fillRect(tv.x - w * 0.012, tv.y - w * 0.012, tv.w + w * 0.024, tv.h + w * 0.024)
  ctx.fillRect(w * 0.44, h * 0.8, w * 0.12, h * 0.07)

  ctx.save()
  ctx.beginPath()
  ctx.rect(tv.x, tv.y, tv.w, tv.h)
  ctx.clip()
  const sky = ctx.createLinearGradient(0, tv.y, 0, tv.y + tv.h * 0.7)
  sky.addColorStop(0, '#5b8fc7')
  sky.addColorStop(1, '#f3d9ae')
  ctx.fillStyle = sky
  ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
  for (const [color, x, y, r] of [
    ['#7f9a94', 0.25, 1.15, 0.42],
    ['#6d8b7c', 0.75, 1.3, 0.55],
    ['#5f8a4f', 0.45, 1.75, 0.9],
  ]) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(tv.x + tv.w * x, tv.y + tv.h * y, tv.w * r, tv.h * r, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  const unit = h * 0.05 * SCALES[level]
  const margin = h * 0.025
  const panel = (x, y, width, height) => {
    ctx.fillStyle = 'rgba(14, 17, 25, 0.86)'
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, unit * 0.3)
    ctx.fill()
  }

  panel(tv.x + margin, tv.y + margin, unit * 5.4, unit * 1.5)
  ctx.fillStyle = '#d9485a'
  ctx.fillRect(tv.x + margin + unit * 0.4, tv.y + margin + unit * 0.5, unit * 3.6, unit * 0.5)

  const bag = { w: unit * 7, h: unit * 5.4 }
  const x = tv.x + tv.w - margin - bag.w
  const y = tv.y + tv.h - margin - bag.h
  panel(x, y, bag.w, bag.h)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `600 ${unit}px Arial, sans-serif`
  ;[
    ['#b9c4d0', '+42'],
    ['#e0566b', '×3'],
    ['#f0913a', '×12'],
  ].forEach(([color, text], i) => {
    const row = y + unit * (1.1 + i * 1.6)
    ctx.fillStyle = color
    ctx.fillRect(x + unit * 0.5, row - unit * 0.5, unit, unit)
    ctx.fillStyle = '#e9ecf2'
    ctx.fillText(text, x + unit * 2.1, row)
  })
  ctx.restore()
}
