const INK = '#e8eaf0'
const HAND = '#4fd1c5'
const STICK = '#ffb454'

function arrow(ctx, x, y, length, color) {
  if (Math.abs(length) < 5) return
  const way = Math.sign(length)
  ctx.strokeStyle = ctx.fillStyle = color
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + length - way * 5, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x + length, y)
  ctx.lineTo(x + length - way * 8, y - 5)
  ctx.lineTo(x + length - way * 8, y + 5)
  ctx.fill()
}

// all three from the side, and everything that moves forward goes to the left,
// so it is easy to see when the stick follows the hand
export function drawChain(canvas, forward, pull) {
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
  ctx.lineCap = 'round'
  const column = w / 3
  const floor = h - 24

  // the mouse with a hand on it
  const x = column / 2 - forward * 20
  ctx.fillStyle = '#343b4d'
  ctx.fillRect(8, floor, column - 16, 4)
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.roundRect(x - 17, floor - 13, 34, 13, [10, 12, 3, 3])
  ctx.fill()
  ctx.strokeStyle = '#d9a37c'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(x - 11, floor - 15)
  ctx.quadraticCurveTo(x + 4, floor - 24, x + 24, floor - 12)
  ctx.stroke()
  arrow(ctx, column / 2, floor + 14, -forward * 28, HAND)

  // the stick
  const base = [column * 1.5, floor]
  ctx.fillStyle = '#343b4d'
  ctx.fillRect(column + 8, floor, column - 16, 4)
  ctx.save()
  ctx.translate(...base)
  ctx.rotate(pull * 0.5)
  ctx.strokeStyle = '#8b92a5'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -42)
  ctx.stroke()
  ctx.strokeStyle = STICK
  ctx.lineWidth = 10
  ctx.beginPath()
  ctx.moveTo(0, -38)
  ctx.lineTo(0, -52)
  ctx.stroke()
  ctx.restore()
  arrow(ctx, column * 1.5, floor + 14, pull * 28, STICK)

  // the plane, its nose to the left
  ctx.save()
  ctx.translate(column * 2.5, h / 2 - 4)
  ctx.rotate(pull * 0.5)
  ctx.fillStyle = '#d0484c'
  ctx.beginPath()
  ctx.moveTo(-28, -5)
  ctx.lineTo(-24, 6)
  ctx.lineTo(28, 1)
  ctx.lineTo(33, -14)
  ctx.lineTo(24, -13)
  ctx.lineTo(17, -4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = INK
  ctx.fillRect(-19, -17, 22, 3)
  ctx.fillRect(-17, 5, 20, 3)
  ctx.fillRect(-14, -15, 2, 21)
  ctx.fillRect(-3, -15, 2, 21)
  ctx.fillRect(-31, -13, 2, 26)
  ctx.restore()
}
