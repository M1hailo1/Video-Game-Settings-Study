function drawField(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6)
  sky.addColorStop(0, '#7db4e6')
  sky.addColorStop(1, '#dcebf3')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#8fb06a'
  ctx.beginPath()
  ctx.ellipse(w * 0.2, h * 0.75, w * 0.6, h * 0.25, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#7aa057'
  ctx.beginPath()
  ctx.ellipse(w * 0.75, h * 0.95, w * 0.85, h * 0.36, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(0, h * 0.85, w, h * 0.15)

  ctx.fillStyle = '#6b4a30'
  ctx.fillRect(w * 0.5 - h * 0.025, h * 0.42, h * 0.05, h * 0.26)
  ctx.fillStyle = '#4c7d3c'
  for (const [x, y, r] of [
    [-0.1, 0.4, 0.11],
    [0.1, 0.39, 0.12],
    [0, 0.29, 0.14],
  ]) {
    ctx.beginPath()
    ctx.arc(w * 0.5 + h * x, h * y, h * r, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function drawVignette(ctx, w, h, level) {
  drawField(ctx, w, h)
  if (level === 0) return

  // a round gradient stretched into an oval that reaches exactly into the corners
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.scale(w / 2, h / 2)
  const shade = ctx.createRadialGradient(0, 0, 0.35, 0, 0, Math.SQRT2)
  shade.addColorStop(0, 'rgba(0,0,0,0)')
  shade.addColorStop(0.5, 'rgba(0,0,0,0.32)')
  shade.addColorStop(1, 'rgba(0,0,0,0.85)')
  ctx.fillStyle = shade
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}
