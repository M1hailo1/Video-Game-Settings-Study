import { makeCanvas } from './canvas.js'

const SIZES = [256, 512, 1024, 2048]

function drawLabel(ctx, w, h) {
  const wood = ctx.createLinearGradient(0, 0, 0, h)
  wood.addColorStop(0, '#8a5c36')
  wood.addColorStop(1, '#6d4526')
  ctx.fillStyle = wood
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * h
    ctx.strokeStyle = i % 3 ? 'rgba(50,26,10,0.35)' : 'rgba(224,180,128,0.3)'
    ctx.lineWidth = h * 0.003 * (1 + (i % 4) * 0.5)
    ctx.beginPath()
    for (let x = 0; x <= w; x += w / 40) {
      ctx.lineTo(x, y + Math.sin(x / (w * 0.13) + i * 0.4) * h * 0.012)
    }
    ctx.stroke()
  }

  ctx.save()
  ctx.translate(w / 2, h * 0.45)
  ctx.rotate(-0.04)
  ctx.fillStyle = '#e9dcb8'
  ctx.fillRect(-w * 0.36, -h * 0.29, w * 0.72, h * 0.58)
  ctx.strokeStyle = '#1f5a4c'
  ctx.lineWidth = h * 0.012
  ctx.strokeRect(-w * 0.34, -h * 0.26, w * 0.68, h * 0.52)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#8f2318'
  ctx.font = `700 ${h * 0.15}px Georgia, serif`
  ctx.fillText('MACHINE OIL', 0, -h * 0.12, w * 0.6)
  ctx.fillStyle = '#22201c'
  ctx.font = `${h * 0.062}px sans-serif`
  ctx.fillText('for lathes, clocks and locks', 0, h * 0.02)
  ctx.font = `${h * 0.042}px sans-serif`
  ctx.fillText('No. 0047-2219-B   500 ml   1934', 0, h * 0.11)
  for (let i = 0; i < 46; i++) {
    ctx.fillRect(-w * 0.2 + (i / 46) * w * 0.4, h * 0.16, ((i * 7) % 3) + 1, h * 0.06)
  }
  ctx.restore()
}

// the same label stored in fewer and fewer texels, then stretched back
export function drawTextureQuality(ctx, w, h, level) {
  const full = makeCanvas(w, h)
  drawLabel(full.getContext('2d'), full.width, full.height)
  let picture = full
  for (let i = level; i < SIZES.length - 1; i++) {
    const half = makeCanvas(picture.width / 2, picture.height / 2)
    half.getContext('2d').drawImage(picture, 0, 0, half.width, half.height)
    picture = half
  }
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(picture, 0, 0, w, h)

  ctx.fillStyle = 'rgba(12,14,20,0.78)'
  ctx.fillRect(0, h * 0.86, w, h * 0.14)
  ctx.fillStyle = '#e8eaf0'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.round(h * 0.07)}px sans-serif`
  ctx.fillText(`${SIZES[level]} × ${SIZES[level]}`, w / 2, h * 0.93)
}
