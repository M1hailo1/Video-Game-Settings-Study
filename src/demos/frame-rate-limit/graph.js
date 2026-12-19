import { HISTORY } from './load.js'

const LINE = '#4fd1c5'
const LIMIT = '#ffb454'
const LEFT = 52
const MIN_SCALE = 20
const MARKS = [30, 60, 144]

// how long each of the last frames took; a flat line means smooth motion
export function drawFrameTimes(canvas, { now, frames }, limit) {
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
  const px = (time) => LEFT + ((time - now + HISTORY) / HISTORY) * (w - LEFT)
  const scale = Math.max(MIN_SCALE, ...frames.map(({ time }) => time * 1.08))
  const py = (ms) => h - 2 - (ms / scale) * (h - 4)

  ctx.font = '11px system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgba(232, 234, 240, 0.75)'
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (const fps of MARKS) {
    const y = py(1000 / fps)
    if (y < 0) continue
    ctx.fillText(`${fps} FPS`, 0, y)
    ctx.moveTo(LEFT, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.rect(LEFT, 0, w - LEFT, h)
  ctx.clip()
  ctx.strokeStyle = LINE
  ctx.lineWidth = 1.5
  ctx.beginPath()
  for (const { start, time } of frames) {
    ctx.lineTo(px(start), py(time))
    ctx.lineTo(px(start + time), py(time))
  }
  ctx.stroke()
  if (limit) {
    ctx.strokeStyle = LIMIT
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.moveTo(LEFT, py(1000 / limit))
    ctx.lineTo(w, py(1000 / limit))
    ctx.stroke()
  }
  ctx.restore()
}
