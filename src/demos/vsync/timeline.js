import { scanned } from './frames.js'

const COLORS = ['#4fd1c5', '#ffb454', '#b794f6', '#63b3ed']
const TEAR = '#ff6b6b'
const WINDOW = 100
const LEFT = 78
const BAR = 24

export const frameColor = ({ id }) => COLORS[id % COLORS.length]

// top row: when the graphics card works on each frame, bottom row: which frame the monitor draws
export function drawTimeline(canvas, sim, labels) {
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

  const { now, period, frames } = sim
  const from = now - WINDOW
  const px = (time) => LEFT + ((time - from) / WINDOW) * (w - LEFT - 2)
  const gpuY = 8
  const screenY = h - BAR - 8
  const bar = (start, end, y, color) => {
    const x = px(Math.max(from, start))
    ctx.fillStyle = color
    ctx.fillRect(x, y, Math.max(0, px(Math.min(now, end)) - x - 1), BAR)
  }

  ctx.font = '12px system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#e8eaf0'
  ctx.fillText(labels.gpu, 0, gpuY + BAR / 2)
  ctx.fillText(labels.monitor, 0, screenY + BAR / 2)

  for (const frame of frames) {
    if ((frame.flip ?? now) < from) continue
    bar(frame.start, frame.finish, gpuY, frameColor(frame))
    if (frame.flip > frame.finish && frame.finish < now) {
      ctx.globalAlpha = 0.25
      bar(frame.finish, frame.flip, gpuY, frameColor(frame))
      ctx.globalAlpha = 1
    }
  }
  const parts = scanned(sim, from, now)
  for (const part of parts) bar(part.from, part.to, screenY, frameColor(part.frame))

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
  ctx.lineWidth = 1
  ctx.setLineDash([3, 3])
  ctx.beginPath()
  for (let time = Math.ceil(from / period) * period; time <= now; time += period) {
    ctx.moveTo(px(time), 0)
    ctx.lineTo(px(time), h)
  }
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = TEAR
  for (const part of parts.slice(1)) {
    if (isRefresh(part.from, period)) continue
    ctx.fillRect(px(part.from) - 2, screenY - 5, 3, BAR + 10)
  }
}

function isRefresh(time, period) {
  return Math.abs(time / period - Math.round(time / period)) < 0.001
}
