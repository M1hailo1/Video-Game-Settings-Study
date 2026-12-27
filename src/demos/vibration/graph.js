import { HISTORY } from './rally.js'

const COLORS = { low: '#ffb454', high: '#4fd1c5' }
const GROUND = { asphalt: '#6d727c', gravel: '#b5946a', curb: '#d8352f', air: '#5f9ccb' }

// the last few seconds of both motors, the newest on the right.
// The chosen kind is filled, the other one is only a line
export function drawGraph(canvas, { history, time }, kind, labels) {
  const dpr = window.devicePixelRatio
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  if (!w || !h) return
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.font = '10px system-ui, sans-serif'
  const x = (at) => w - ((time - at) / HISTORY) * w
  const other = kind === 'motors' ? 'precise' : 'motors'
  const tall = 44
  const top = 14

  const rows = [
    ['low', top],
    ['high', top + tall + 30],
  ]
  for (const [side, y] of rows) {
    const bottom = y + tall
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'
    ctx.fillRect(0, y, w, tall)
    const trace = (name) =>
      history.forEach((one) => ctx.lineTo(x(one.time), bottom - one[name][side] * tall))
    if (history.length) {
      ctx.fillStyle = COLORS[side]
      ctx.beginPath()
      ctx.moveTo(x(history[0].time), bottom)
      trace(kind)
      ctx.lineTo(x(history.at(-1).time), bottom)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'
      ctx.lineWidth = 0.8
      ctx.beginPath()
      trace(other)
      ctx.stroke()
    }
    ctx.fillStyle = '#c6ccd8'
    ctx.textAlign = 'left'
    ctx.fillText(labels[side], 0, y - 4)
  }

  // what the car drives over, with a name at the start of every part
  const floor = top + tall * 2 + 36
  let from = 0
  history.forEach((one, i) => {
    const next = history[i + 1]
    if (next && next.surface === one.surface) return
    const [a, b] = [x(history[from].time), x(one.time)]
    ctx.fillStyle = GROUND[one.surface]
    ctx.fillRect(a, floor, b - a + 0.5, 5)
    const label = labels.surfaces[one.surface]
    if (b - a > ctx.measureText(label).width + 4) ctx.fillText(label, Math.max(0, a), floor + 17)
    from = i + 1
  })
  let free = -Infinity
  for (const { time: at, event } of history) {
    if (!event) continue
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(x(at), top)
    ctx.lineTo(x(at), floor)
    ctx.stroke()
    ctx.setLineDash([])
    // two events close together would write over each other
    const label = labels.events[event]
    const wide = ctx.measureText(label).width
    const left = Math.min(w - wide, x(at) + 4)
    if (left < free) continue
    free = left + wide + 6
    ctx.fillStyle = '#fff'
    ctx.fillText(label, left, top + tall + 12)
  }
}
