const HOUSES = ['#c98f78', '#b9c4cf', '#d8b48a', '#9db3a4']

function drawStreet(ctx, x, y, w, h, offset) {
  const ground = y + h * 0.74
  ctx.fillStyle = '#a9cdea'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = '#5b616b'
  ctx.fillRect(x, ground, w, y + h - ground)
  const step = h * 0.5
  for (let i = -2; i * step < w + step; i++) {
    const left = x + i * step + offset * 0.6
    const top = y + h * (0.2 + ((i + 2) % 3) * 0.09)
    ctx.fillStyle = HOUSES[(i + 2) % HOUSES.length]
    ctx.fillRect(left, top, step * 0.94, ground - top)
    ctx.fillStyle = '#3c4f66'
    for (const column of [0.18, 0.58]) {
      for (let row = top + h * 0.07; row < ground - h * 0.14; row += h * 0.17) {
        ctx.fillRect(left + step * column, row, step * 0.18, h * 0.09)
      }
    }
  }
  const pole = h * 0.06
  for (let i = -1; i * h * 0.72 < w + h; i++) {
    const left = x + i * h * 0.72 + h * 0.3 + offset
    for (let part = 0; part < 9; part++) {
      ctx.fillStyle = part % 2 ? '#d8382f' : '#f2f2ee'
      ctx.fillRect(left, y + (h * 0.9 * part) / 9, pole, (h * 0.9) / 9 + 1)
    }
  }
}

// every band comes from a later frame, so it is shifted a bit further
function drawScreen(ctx, x, y, w, h, tears) {
  const edges = [0, ...tears, 1]
  edges.slice(1).forEach((bottom, i) => {
    const top = edges[i]
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y + h * top, w, h * (bottom - top))
    ctx.clip()
    drawStreet(ctx, x, y, w, h, -i * h * 0.11)
    ctx.restore()
  })
}

function drawLabel(ctx, x, y, h, text) {
  ctx.font = `600 ${Math.round(h * 0.07)}px system-ui, sans-serif`
  const width = ctx.measureText(text).width + h * 0.08
  ctx.fillStyle = 'rgba(10, 12, 18, 0.75)'
  ctx.fillRect(x + h * 0.04, y + h * 0.04, width, h * 0.12)
  ctx.fillStyle = '#e8eaf0'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + h * 0.08, y + h * 0.105)
}

// levels: Off (torn), On (whole), Adaptive (whole with enough FPS, torn without)
export function drawVsync(ctx, w, h, level) {
  if (level < 2) {
    drawScreen(ctx, 0, 0, w, h, level === 0 ? [0.3, 0.64] : [])
    return
  }
  const half = w / 2
  drawScreen(ctx, 0, 0, half, h, [])
  drawScreen(ctx, half, 0, half, h, [0.55])
  ctx.fillStyle = '#12151d'
  ctx.fillRect(half - 2, 0, 4, h)
  drawLabel(ctx, 0, 0, h, '90 FPS')
  drawLabel(ctx, half, 0, h, '45 FPS')
}
