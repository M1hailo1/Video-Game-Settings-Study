const DUMMY = '#e2793a'
const ZONE = '79, 209, 197'
// how far the shots spread around the chest, as a share of the dummy's height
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

// levels: Off, Low, Standard, High; a dummy on a range with the shots that hit and missed it
export function drawAimAssist(ctx, w, h, level) {
  const horizon = h * 0.58
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#8fb5d8')
  sky.addColorStop(1, '#c4d8ea')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, horizon)
  ctx.fillStyle = '#7b6548'
  ctx.fillRect(0, horizon - h * 0.12, w, h * 0.12)
  ctx.fillStyle = '#b49f78'
  ctx.fillRect(0, horizon, w, h - horizon)

  const size = h * 0.5
  const x = w / 2
  const feet = horizon + h * 0.16
  const chest = feet - size * 0.62

  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'
  ctx.beginPath()
  ctx.ellipse(x, feet, size * 0.22, size * 0.04, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#555'
  ctx.fillRect(x - size * 0.02, feet - size * 0.3, size * 0.04, size * 0.3)
  ctx.fillStyle = DUMMY
  ctx.beginPath()
  ctx.roundRect(x - size * 0.15, feet - size * 0.92, size * 0.3, size * 0.64, size * 0.15)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, feet - size * 1.02, size * 0.08, 0, Math.PI * 2)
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
