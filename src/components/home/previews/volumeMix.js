// the same presets and colours as the demo
const CHANNELS = [
  { name: 'master', color: '#e8eaf0', levels: [100, 100, 100] },
  { name: 'music', color: '#b794f4', levels: [60, 100, 30] },
  { name: 'effects', color: '#f0a04b', levels: [80, 65, 50] },
  { name: 'dialogue', color: '#4fd1c5', levels: [100, 70, 100] },
]

function drawIcon(ctx, name, x, y, size) {
  ctx.beginPath()
  if (name === 'music') {
    ctx.arc(x - size * 0.25, y + size * 0.3, size * 0.22, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(x - size * 0.06, y - size * 0.45, size * 0.1, size * 0.75)
    ctx.fillRect(x - size * 0.06, y - size * 0.45, size * 0.4, size * 0.12)
  } else if (name === 'dialogue') {
    ctx.roundRect(x - size * 0.5, y - size * 0.4, size, size * 0.65, size * 0.2)
    ctx.moveTo(x - size * 0.2, y + size * 0.2)
    ctx.lineTo(x - size * 0.35, y + size * 0.5)
    ctx.lineTo(x, y + size * 0.2)
    ctx.fill()
  } else if (name === 'effects') {
    for (let i = 0; i < 16; i++) {
      const radius = i % 2 ? size * 0.2 : size * 0.5
      const angle = (i / 16) * Math.PI * 2
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
    }
    ctx.fill()
  } else {
    ctx.arc(x, y, size * 0.3, 0, Math.PI * 2)
    ctx.fill()
  }
}

// levels: Balanced, Music, Dialogue
export function drawVolumeMix(ctx, w, h, level) {
  ctx.fillStyle = '#161922'
  ctx.fillRect(0, 0, w, h)
  const top = h * 0.3
  const bottom = h * 0.88
  const spacing = w / (CHANNELS.length + 1)
  const icon = Math.min(h * 0.11, spacing * 0.35)

  CHANNELS.forEach((channel, i) => {
    const x = spacing * (i + 1)
    const value = channel.levels[level] / 100
    const knob = bottom - (bottom - top) * value

    ctx.fillStyle = channel.color
    drawIcon(ctx, channel.name, x, h * 0.15, icon)

    // the fader's slot, filled up to the knob
    ctx.fillStyle = '#2a2e3a'
    ctx.fillRect(x - 3, top, 6, bottom - top)
    ctx.fillStyle = channel.color
    ctx.globalAlpha = 0.6
    ctx.fillRect(x - 3, knob, 6, bottom - knob)
    ctx.globalAlpha = 1
    ctx.fillStyle = '#d8dce6'
    ctx.fillRect(x - spacing * 0.22, knob - 6, spacing * 0.44, 12)
    ctx.fillStyle = '#161922'
    ctx.fillRect(x - spacing * 0.22, knob - 1, spacing * 0.44, 2)
  })
}
