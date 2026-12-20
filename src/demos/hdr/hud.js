// the game's interface. Only its shape is drawn here, the shader gives it a brightness
export function drawHud(width, height, dpr) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * dpr))
  canvas.height = Math.max(1, Math.round(height * dpr))
  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  ctx.fillStyle = ctx.strokeStyle = '#fff'
  const bottom = height - 26

  // health
  ctx.fillRect(28, bottom - 15, 5, 17)
  ctx.fillRect(22, bottom - 9, 17, 5)
  ctx.font = '700 26px Arial, sans-serif'
  ctx.fillText('85', 48, bottom + 2)
  ctx.lineWidth = 1.5
  ctx.strokeRect(90, bottom - 13, 130, 12)
  ctx.fillRect(93, bottom - 10, 105, 6)

  // ammo
  ctx.textAlign = 'right'
  ctx.fillText('24', width - 78, bottom + 2)
  ctx.font = '400 18px Arial, sans-serif'
  ctx.fillText('/ 90', width - 28, bottom + 2)

  // crosshair
  const x = Math.round(width / 2)
  const y = Math.round(height / 2)
  for (const [dx, dy, w, h] of [
    [-14, -1, 9, 2],
    [5, -1, 9, 2],
    [-1, -14, 2, 9],
    [-1, 5, 2, 9],
  ]) {
    ctx.fillRect(x + dx, y + dy, w, h)
  }
  return canvas
}
