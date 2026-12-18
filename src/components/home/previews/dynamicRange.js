const WHISPER = '#4fd1c5'
const LOUD = '#f0a04b'

// the same scene as the demo: whispers, an explosion, gunfire, a whisper, another explosion
const SOUNDS = [
  { type: 'whisper', from: 0.03, to: 0.14 },
  { type: 'whisper', from: 0.16, to: 0.27 },
  { type: 'explosion', from: 0.3, to: 0.47 },
  { type: 'gunfire', from: 0.5, to: 0.58 },
  { type: 'whisper', from: 0.6, to: 0.69 },
  { type: 'explosion', from: 0.72, to: 0.9 },
]

// levels measured in the demo, in dB: Wide, Medium, Night
const LEVELS = {
  whisper: [-43, -28, -22],
  gunfire: [-26, -21, -22],
  explosion: [-13, -13, -15],
}
const FLOOR = -50

function noise(i) {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

// levels: Wide, Medium, Night
export function drawDynamicRange(ctx, w, h, level) {
  ctx.fillStyle = '#10131a'
  ctx.fillRect(0, 0, w, h)
  const middle = h / 2
  const height = (db) => Math.max(0, (db - FLOOR) / -FLOOR) * h * 0.42
  const bar = Math.max(2, w / 160)

  for (const sound of SOUNDS) {
    const peak = height(LEVELS[sound.type][level])
    ctx.fillStyle = sound.type === 'whisper' ? WHISPER : LOUD
    for (let x = sound.from * w; x < sound.to * w; x += bar * 1.6) {
      const along = (x / w - sound.from) / (sound.to - sound.from)
      // explosions hit at once and fade; whispers and gunfire come in bursts
      const shape =
        sound.type === 'explosion'
          ? Math.exp(-along * 2.5)
          : 0.55 + 0.45 * Math.abs(Math.sin(along * Math.PI * (sound.type === 'gunfire' ? 7 : 4)))
      const size = peak * shape * (0.7 + 0.3 * noise(x))
      ctx.fillRect(x, middle - size, bar, size * 2)
    }
  }

  // how far apart the quietest and the loudest sounds are
  const quiet = middle - height(LEVELS.whisper[level])
  const loud = middle - height(LEVELS.explosion[level])
  ctx.strokeStyle = 'rgba(232, 234, 240, 0.6)'
  ctx.setLineDash([4, 4])
  ctx.lineWidth = 1
  for (const y of [quiet, loud]) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w * 0.92, y)
    ctx.stroke()
  }
  ctx.setLineDash([])
  const x = w * 0.955
  ctx.beginPath()
  ctx.moveTo(x, quiet)
  ctx.lineTo(x, loud)
  ctx.stroke()
  ctx.fillStyle = '#e8eaf0'
  ctx.font = `600 ${Math.round(h * 0.06)}px system-ui, sans-serif`
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  const gap = LEVELS.explosion[level] - LEVELS.whisper[level]
  ctx.fillText(`${gap} dB`, w * 0.98, loud - 6)
}
