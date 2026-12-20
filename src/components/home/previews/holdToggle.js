const START = 0.3
const END = 0.78
const TAP = 0.05

function drawKey(ctx, x, y, size, pressed) {
  ctx.fillStyle = '#8a90a0'
  ctx.beginPath()
  ctx.roundRect(x, y + size * 0.12, size, size, size * 0.18)
  ctx.fill()
  const shift = pressed ? size * 0.1 : 0
  ctx.fillStyle = pressed ? '#1fd3bd' : '#e8eaf0'
  ctx.beginPath()
  ctx.roundRect(x, y + shift, size, size, size * 0.18)
  ctx.fill()
  ctx.fillStyle = '#14161c'
  ctx.font = `700 ${size * 0.55}px Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('S', x + size / 2, y + shift + size * 0.53)
}

function drawPerson(ctx, x, ground, size, crouching) {
  const height = size * (crouching ? 0.62 : 1)
  ctx.strokeStyle = '#3a4766'
  ctx.lineCap = 'round'
  ctx.lineWidth = size * 0.11
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(x, ground - height * 0.45)
    if (crouching) ctx.lineTo(x + size * (0.1 + side * 0.1), ground - height * 0.3)
    ctx.lineTo(x + side * size * 0.12, ground - size * 0.05)
    ctx.stroke()
  }
  ctx.strokeStyle = '#d9653b'
  ctx.lineWidth = size * 0.22
  ctx.beginPath()
  ctx.moveTo(x, ground - height * 0.5)
  ctx.lineTo(x + (crouching ? size * 0.14 : 0), ground - height * 0.72)
  ctx.stroke()
  ctx.fillStyle = '#d9a988'
  ctx.beginPath()
  ctx.arc(x + (crouching ? size * 0.24 : 0), ground - height * 0.72 - size * 0.2, size * 0.12, 0, 7)
  ctx.fill()
}

// top: someone crouching through a tunnel. Bottom: when the finger is on the button for that
export function drawHoldToggle(ctx, w, h, level) {
  ctx.fillStyle = '#b5d6ea'
  ctx.fillRect(0, 0, w, h)
  const ground = h * 0.58
  ctx.fillStyle = '#7fa55a'
  ctx.fillRect(0, ground, w, h * 0.06)
  ctx.fillStyle = '#8a6238'
  ctx.fillRect(w * START, ground - h * 0.31, w * (END - START), h * 0.06)
  ctx.fillStyle = '#6f9a4c'
  ctx.beginPath()
  ctx.ellipse(
    (w * (START + END)) / 2,
    ground - h * 0.3,
    (w * (END - START)) / 2,
    h * 0.13,
    0,
    Math.PI,
    0,
  )
  ctx.fill()
  const size = h * 0.38
  drawPerson(ctx, w * 0.17, ground, size, false)
  drawPerson(ctx, w * 0.53, ground, size, true)
  drawPerson(ctx, w * 0.9, ground, size, false)

  ctx.fillStyle = '#171a22'
  ctx.fillRect(0, h * 0.64, w, h * 0.36)
  const track = { y: h * 0.8, h: h * 0.07 }
  drawKey(ctx, w * 0.06, h * 0.735, h * 0.16, true)
  ctx.fillStyle = '#2b303d'
  ctx.fillRect(w * START - w * 0.06, track.y, w * (END - START) + w * 0.14, track.h)
  ctx.fillStyle = '#1fd3bd'
  if (level === 0) ctx.fillRect(w * START, track.y, w * (END - START), track.h)
  else {
    for (const at of [START, END]) ctx.fillRect(w * at, track.y, w * TAP, track.h)
  }
}
