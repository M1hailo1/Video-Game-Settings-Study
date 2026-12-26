const SPAN = 6 // seconds
const ROWS = [
  { key: 'hit', color: '#ffb454' },
  { key: 'step', color: '#4fd1c5' },
]

export function remember(trace, point) {
  trace.push(point)
  while (trace[0].time < point.time - SPAN) trace.shift()
}

// both rows go from -1 to 1, where 1 is the strongest the setting allows
export function drawMotion(canvas, trace) {
  const dpr = window.devicePixelRatio
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  if (!w || !h || !trace.length) return
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const now = trace[trace.length - 1].time
  const px = (time) => w - ((now - time) / SPAN) * w
  const half = h / ROWS.length / 2 - 3

  ROWS.forEach(({ key, color }, i) => {
    const middle = (h / ROWS.length) * (i + 0.5)
    const line = (value) => {
      ctx.beginPath()
      for (const point of trace) ctx.lineTo(px(point.time), middle - value(point) * half)
    }
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
    ctx.beginPath()
    ctx.moveTo(0, middle)
    ctx.lineTo(w, middle)
    ctx.stroke()
    if (key === 'hit') {
      // the limit inside which the noise moves
      ctx.setLineDash([4, 4])
      ctx.strokeStyle = 'rgba(255, 180, 84, 0.55)'
      for (const sign of [1, -1]) {
        line((point) => point.limit * sign)
        ctx.stroke()
      }
      ctx.setLineDash([])
    }
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    line((point) => point[key])
    ctx.stroke()
  })
}
