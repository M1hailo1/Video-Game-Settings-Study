import { cmPerTurn, PAD } from './mouse.js'

const RULER = 5 // cm of extra room under the pad

// the mouse pad from above. The bar shows how far the hand goes for a full turn
export function drawPad(canvas, { at, up, trail }, edpi) {
  const dpr = window.devicePixelRatio
  const [w, h] = [canvas.clientWidth, canvas.clientHeight]
  if (!w || !h) return
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  const ctx = canvas.getContext('2d')
  const scale = Math.min(w / PAD.width, h / (PAD.height + RULER)) * dpr
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, (PAD.height / 2) * scale)

  const [halfW, halfH] = [PAD.width / 2, PAD.height / 2]
  ctx.fillStyle = '#252b3a'
  ctx.beginPath()
  ctx.roundRect(-halfW, -halfH, PAD.width, PAD.height, 1.2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)'
  ctx.lineWidth = 0.1
  ctx.beginPath()
  for (let x = -halfW + 5; x < halfW; x += 5) {
    ctx.moveTo(x, -halfH)
    ctx.lineTo(x, halfH)
  }
  for (let y = -halfH + 5; y < halfH; y += 5) {
    ctx.moveTo(-halfW, y)
    ctx.lineTo(halfW, y)
  }
  ctx.stroke()

  ctx.strokeStyle = '#4fd1c5'
  ctx.lineWidth = 0.35
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const [x, y] of trail) ctx.lineTo(x, y)
  ctx.stroke()

  // a lifted mouse is closer to the eye, so it is bigger and its shadow falls away
  const lifted = up > 0 ? 1 : 0
  ctx.save()
  ctx.translate(...at)
  ctx.scale(1 + lifted * 0.1, 1 + lifted * 0.1)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.beginPath()
  ctx.roundRect(-3.2 + 0.4 + lifted, -5.6 + 0.5 + lifted, 6.4, 11.4, 3.1)
  ctx.fill()
  ctx.fillStyle = '#e8eaf0'
  ctx.beginPath()
  ctx.roundRect(-3.2, -5.6, 6.4, 11.4, 3.1)
  ctx.fill()
  ctx.strokeStyle = '#8b92a5'
  ctx.lineWidth = 0.18
  ctx.beginPath()
  ctx.moveTo(-3.2, -0.9)
  ctx.lineTo(3.2, -0.9)
  ctx.moveTo(0, -5.6)
  ctx.lineTo(0, -0.9)
  ctx.stroke()
  ctx.fillStyle = '#3a4152'
  ctx.beginPath()
  ctx.roundRect(-0.5, -4.2, 1, 2.2, 0.5)
  ctx.fill()
  ctx.restore()

  const turn = cmPerTurn(edpi)
  const long = Math.min(PAD.width, turn)
  const y = halfH + 2.6
  ctx.strokeStyle = '#ffb454'
  ctx.lineWidth = 0.45
  ctx.beginPath()
  ctx.moveTo(-long / 2, y)
  ctx.lineTo(long / 2, y)
  ctx.moveTo(-long / 2, y - 1)
  ctx.lineTo(-long / 2, y + 1)
  if (turn <= PAD.width) {
    ctx.moveTo(long / 2, y - 1)
    ctx.lineTo(long / 2, y + 1)
  } else {
    // longer than the pad
    ctx.moveTo(long / 2 - 1, y - 1)
    ctx.lineTo(long / 2 - 0.2, y)
    ctx.lineTo(long / 2 - 1, y + 1)
  }
  ctx.stroke()
}
