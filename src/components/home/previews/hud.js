const W = 380
const H = 240
const CYAN = '#7fe6ee'
const AMBER = '#ffc35c'
const RED = '#ff6350'

function corridor(ctx) {
  ctx.fillStyle = '#090d10'
  ctx.fillRect(0, 0, W, H)
  const quad = (color, points) => {
    ctx.fillStyle = color
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.fill()
  }
  // walls, floor and ceiling get darker towards the far end
  for (let i = 0; i < 5; i++) {
    const [near, far] = [1 / (1 + i * 0.75), 1 / (1 + (i + 1) * 0.75)]
    const light = 34 - i * 5 - (i % 2) * 5
    const at = (x, y, size) => [215 + (x * W - 215) * size, 104 + (y * H - 104) * size]
    quad(`hsl(200, 8%, ${light}%)`, [at(0, 0, near), at(0, 0, far), at(0, 1, far), at(0, 1, near)])
    quad(`hsl(200, 8%, ${light - 4}%)`, [
      at(1, 0, near),
      at(1, 0, far),
      at(1, 1, far),
      at(1, 1, near),
    ])
    quad(`hsl(200, 6%, ${light - 9}%)`, [
      at(0, 1, near),
      at(0, 1, far),
      at(1, 1, far),
      at(1, 1, near),
    ])
    quad(`hsl(200, 6%, ${light - 16}%)`, [
      at(0, 0, near),
      at(0, 0, far),
      at(1, 0, far),
      at(1, 0, near),
    ])
    if (i % 2 === 0) {
      quad('#ffd9a0', [at(0.45, 0, near), at(0.45, 0, far), at(0.62, 0, far), at(0.62, 0, near)])
    }
  }
}

function mutant(ctx, x, y, size, wound) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.lineCap = 'round'
  const line = (color, width, ...points) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    points.forEach(([px, py]) => ctx.lineTo(px, py))
    ctx.stroke()
  }
  for (const side of [-1, 1]) {
    line('#4a4642', 6, [side * 5, -30], [side * 7, 0])
    line('#7c3a30', 5, [side * 8, -52], [side * 22, -70])
    line('#e0cdae', 4, [side * 22, -70], [side * 17, -92])
  }
  line(wound ? '#ff7a3a' : '#a5806c', 17, [0, -52], [0, -34])
  ctx.fillStyle = '#a5806c'
  ctx.beginPath()
  ctx.ellipse(0, -71, 7, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#ffd27a'
  ctx.fillRect(-4, -73, 2.5, 2.5)
  ctx.fillRect(2, -73, 2.5, 2.5)
  ctx.restore()
}

function engineer(ctx, lit) {
  ctx.fillStyle = '#6b5a45'
  ctx.fillRect(82, 196, 20, 50)
  ctx.fillRect(108, 196, 20, 50)
  ctx.beginPath()
  ctx.roundRect(70, 112, 70, 90, 18)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(134, 118, 48, 17, 8)
  ctx.fill()
  ctx.fillStyle = '#9a8a6e'
  ctx.beginPath()
  ctx.arc(105, 90, 21, 0, Math.PI * 2)
  ctx.fill()
  for (let i = 0; i < 4; i++) ctx.fillRect(74, 124 + i * 18, 62, 9)
  ctx.fillStyle = '#2a2c2e'
  for (const y of [80, 89, 98]) ctx.fillRect(85, y, 40, 3)
  ctx.fillStyle = '#16191b'
  ctx.fillRect(97, 116, 16, 82)
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = lit && i < 5 ? AMBER : '#2b3337'
    ctx.fillRect(100, 188 - i * 10, 10, 7)
  }
  ctx.fillStyle = '#4d5358'
  ctx.fillRect(178, 112, 26, 18)
  ctx.fillStyle = '#d9822f'
  ctx.fillRect(200, 116, 14, 8)
}

function text(ctx, value, x, y, size, color, align = 'left') {
  ctx.font = `700 ${size}px system-ui, sans-serif`
  ctx.textAlign = align
  ctx.fillStyle = color
  ctx.fillText(value, x, y)
}

function world(ctx) {
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = CYAN
    ctx.fillRect(176 + i * 7, 226 - i * 15, 9 - i, 9 - i)
  }
  ctx.strokeStyle = CYAN
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(192, 90, 14, -Math.PI / 2, Math.PI * 0.8)
  ctx.stroke()
  text(ctx, '8', 192, 96, 16, CYAN, 'center')
  ctx.fillStyle = CYAN
  for (const x of [-7, 0, 7]) {
    ctx.beginPath()
    ctx.arc(258 + x, 122, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
}

function screen(ctx, full) {
  const panel = (x, y, w, h) => {
    ctx.fillStyle = 'rgba(6, 16, 22, 0.78)'
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 4)
    ctx.fill()
  }
  panel(312, 204, 58, 28)
  text(ctx, '8', 334, 225, 20, '#ffffff', 'right')
  text(ctx, '/ 26', 338, 225, 11, '#b7c9ce')
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    ctx.moveTo(258 + x * 5, 122 + y * 5)
    ctx.lineTo(258 + x * 11, 122 + y * 11)
  }
  ctx.stroke()
  text(ctx, '46', 274, 100, 17, AMBER)
  if (!full) return
  panel(10, 204, 104, 28)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(17, 219, 90, 7)
  ctx.fillStyle = AMBER
  ctx.fillRect(17, 219, 56, 7)
  text(ctx, '62', 107, 215, 10, '#ffffff', 'right')
  panel(10, 10, 66, 66)
  ctx.fillStyle = 'rgba(127, 230, 238, 0.3)'
  ctx.fillRect(28, 14, 30, 58)
  ctx.fillStyle = RED
  for (const [x, y] of [
    [38, 34],
    [48, 24],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(40, 54, 6, 8)
  panel(140, 10, 110, 20)
  ctx.fillStyle = AMBER
  ctx.fillRect(150, 18, 90, 4)
  for (const [x, y, health] of [
    [241, 62, 14],
    [292, 74, 22],
  ]) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(x, y, 34, 6)
    ctx.fillStyle = RED
    ctx.fillRect(x + 1, y + 1, health, 4)
  }
}

export function drawHud(ctx, w, h, level) {
  const scale = Math.max(w / W, h / H)
  ctx.save()
  ctx.translate((w - W * scale) / 2, (h - H * scale) / 2)
  ctx.scale(scale, scale)
  corridor(ctx)
  mutant(ctx, 308, 164, 0.85, false)
  mutant(ctx, 258, 176, 1.1, level === 1)
  engineer(ctx, level === 1)
  if (level === 1) world(ctx)
  if (level > 1) screen(ctx, level === 3)
  ctx.restore()
}
