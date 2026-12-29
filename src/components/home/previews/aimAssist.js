const DUCK = '#f2c230'
const BEAK = '#e8702a'
const ZONE = '79, 209, 197'
// how far the shots spread around the chest, as a share of the duck's height
const SPREAD = [0.75, 0.5, 0.32, 0.18]
const SHOTS = 18

// the same pseudo-random shots every time, so the levels differ only in spread
function shots() {
  let seed = 3
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: SHOTS }, () => {
    const angle = random() * Math.PI * 2
    const distance = Math.sqrt(random())
    return [Math.cos(angle) * distance, Math.sin(angle) * distance]
  })
}
const PATTERN = shots()

// levels: Off, Low, Standard, High; a tin duck at a fair with the shots that hit and missed it
export function drawAimAssist(ctx, w, h, level) {
  const horizon = h * 0.58
  // the sunburst behind the duck
  ctx.fillStyle = '#2f8790'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#4a9f9f'
  for (let i = 0; i < 16; i += 2) {
    const [from, to] = [i, i + 1].map((step) => Math.PI + (step / 16) * Math.PI)
    ctx.beginPath()
    ctx.moveTo(w / 2, horizon)
    ctx.arc(w / 2, horizon, w, from, to)
    ctx.fill()
  }
  ctx.fillStyle = '#b9965a'
  ctx.fillRect(0, horizon, w, h - horizon)

  const size = h * 0.5
  const x = w / 2
  const feet = horizon + h * 0.16
  const chest = feet - size * 0.62

  const disc = (color, dx, up, width, height) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x + dx * size, feet - up * size, width * size, height * size, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#555'
  ctx.fillRect(x - size * 0.02, feet - size * 0.35, size * 0.04, size * 0.4)
  disc(DUCK, 0, 0.56, 0.15, 0.27)
  ctx.fillRect(x - size * 0.06, feet - size * 0.95, size * 0.12, size * 0.25)
  disc(DUCK, 0, 0.97, 0.11, 0.11)
  disc(BEAK, 0, 0.93, 0.06, 0.028)
  for (const side of [-1, 1]) disc('#1c1a1a', side * 0.04, 1, 0.013, 0.015)
  const rings = ['#f7f1e1', '#c8372f', '#f7f1e1', '#c8372f']
  rings.forEach((color, i) => disc(color, 0, 0.62, 0.1 - i * 0.026, 0.1 - i * 0.026))
  // painted waves hide the rail
  ctx.fillStyle = '#2f7fa8'
  ctx.beginPath()
  ctx.moveTo(0, h)
  for (let i = 0; i <= 60; i++) {
    ctx.lineTo((i / 60) * w, feet - size * (0.12 + 0.05 * Math.abs(Math.sin(i * 0.42))))
  }
  ctx.lineTo(w, h)
  ctx.fill()

  // the assist zone grows brighter with the level
  if (level > 0) {
    ctx.strokeStyle = `rgba(${ZONE}, ${0.3 + level * 0.2})`
    ctx.lineWidth = Math.max(1.5, h * 0.012)
    ctx.beginPath()
    ctx.arc(x, chest, size * 0.55, 0, Math.PI * 2)
    ctx.stroke()
  }

  for (const [dx, dy] of PATTERN) {
    const sx = x + dx * size * SPREAD[level]
    const sy = chest + dy * size * SPREAD[level] * 1.2
    const onBody =
      Math.abs(sx - x) < size * 0.15 && sy > feet - size * 1.1 && sy < feet - size * 0.28
    ctx.fillStyle = onBody ? '#2b1a10' : 'rgba(255, 255, 255, 0.55)'
    ctx.beginPath()
    ctx.arc(sx, sy, Math.max(1.5, h * 0.012), 0, Math.PI * 2)
    ctx.fill()
  }

  // crosshair
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = Math.max(1, h * 0.008)
  const gap = h * 0.02
  const arm = h * 0.04
  ctx.beginPath()
  for (const [ax, ay] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    ctx.moveTo(x + ax * gap, chest + ay * gap)
    ctx.lineTo(x + ax * (gap + arm), chest + ay * (gap + arm))
  }
  ctx.stroke()
}
