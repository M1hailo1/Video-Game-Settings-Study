import { shownAt, slotStart } from './timing.js'

export const REAL = '#4fd1c5'
export const GENERATED = '#ffb454'
const WINDOW = 240 // ms
const LEFT = 78
const BAR = 24

// top row: when the graphics card draws each frame, bottom row: what the screen shows.
// The slanted lines follow each drawn frame from the moment it reads the controls to the screen
export function drawTimeline(canvas, now, settings, labels) {
  const dpr = window.devicePixelRatio
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const from = now - WINDOW
  const px = (time) => LEFT + ((time - from) / WINDOW) * (w - LEFT - 2)
  const screenY = h - BAR
  const bar = (start, end, y, color, name) => {
    const x = px(Math.max(from, start))
    const width = px(Math.min(now, end)) - x - 1
    if (width <= 0) return
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, BAR)
    if (width < ctx.measureText(name).width + 6) return
    ctx.fillStyle = '#10131a'
    ctx.fillText(name, x + width / 2, y + BAR / 2)
  }

  ctx.font = '12px system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#e8eaf0'
  ctx.fillText(labels.gpu, 0, BAR / 2)
  ctx.fillText(labels.screen, 0, screenY + BAR / 2)
  ctx.textAlign = 'center'

  const frameTime = 1000 / settings.base
  const name = (frame) => String(((frame % 100) + 100) % 100)
  for (let frame = Math.floor(from / frameTime); frame * frameTime < now; frame++) {
    bar(frame * frameTime, (frame + 1) * frameTime, 0, REAL, name(frame))
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.lineWidth = 1.5
  for (let { slot } = shownAt(from, settings); slotStart(slot, settings) < now; slot++) {
    const start = slotStart(slot, settings)
    const { frame, phase } = shownAt(start, settings)
    const real = phase === 1
    bar(
      start,
      slotStart(slot + 1, settings),
      screenY,
      real ? REAL : GENERATED,
      real ? name(frame) : '',
    )
    if (!real || frame * frameTime < from) continue
    ctx.beginPath()
    ctx.moveTo(px(frame * frameTime) + 1, BAR + 2)
    ctx.lineTo(px(start) + 1, screenY - 2)
    ctx.stroke()
  }
}
