const PLAYING = '#4fd1c5'

// the same layouts as the demo: degrees from straight ahead, positive to the right
const LAYOUTS = [[], [-30, 30], [-30, 0, 30, -110, 110], [-30, 0, 30, -90, 90, -150, 150]]
const SUBWOOFER = -58 // off to the side here, so it doesn't cover the front left speaker

function drawSpeaker(ctx, x, y, size, angle) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = '#2e323c'
  ctx.beginPath()
  ctx.roundRect(-size * 0.6, -size * 0.45, size * 1.2, size * 0.9, size * 0.15)
  ctx.fill()
  ctx.fillStyle = PLAYING
  ctx.fillRect(-size * 0.4, size * 0.3, size * 0.8, size * 0.15)
  ctx.restore()
}

// a few short arcs leaving a point towards the head
function drawWaves(ctx, x, y, toward, size) {
  ctx.strokeStyle = PLAYING
  for (let i = 1; i <= 3; i++) {
    ctx.globalAlpha = 0.8 - i * 0.2
    ctx.beginPath()
    ctx.arc(x, y, size * i * 0.55, toward - 0.45, toward + 0.45)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

// levels: Headphones, Stereo, 5.1, 7.1, seen from above with the player facing up
export function drawSpeakerSetup(ctx, w, h, level) {
  const floor = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6)
  floor.addColorStop(0, '#2a2d38')
  floor.addColorStop(1, '#12141a')
  ctx.fillStyle = floor
  ctx.fillRect(0, 0, w, h)

  const head = { x: w / 2, y: h * 0.52 }
  // the headphones level has nothing else to show, so its head is drawn bigger
  const size = h * (level === 0 ? 0.16 : 0.08)
  const radius = h * 0.38
  ctx.lineWidth = Math.max(1.5, h * 0.01)

  const place = (degrees, distance = radius) => {
    const angle = (degrees * Math.PI) / 180
    return { x: head.x + Math.sin(angle) * distance, y: head.y - Math.cos(angle) * distance }
  }

  const speakers = LAYOUTS[level].map((degrees) => place(degrees))
  if (level >= 2) speakers.push({ ...place(SUBWOOFER, radius * 1.15), sub: true })
  for (const speaker of speakers) {
    const toward = Math.atan2(head.y - speaker.y, head.x - speaker.x)
    if (!speaker.sub) drawWaves(ctx, speaker.x, speaker.y, toward, size)
    drawSpeaker(ctx, speaker.x, speaker.y, speaker.sub ? size * 1.2 : size, toward - Math.PI / 2)
  }

  // the player's head, with headphones in the first level
  ctx.fillStyle = '#c9c3b8'
  ctx.beginPath()
  ctx.ellipse(head.x, head.y, size * 0.85, size, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(head.x - size * 0.2, head.y - size * 0.9)
  ctx.lineTo(head.x, head.y - size * 1.3)
  ctx.lineTo(head.x + size * 0.2, head.y - size * 0.9)
  ctx.fill()
  if (level === 0) {
    ctx.strokeStyle = '#3a3e48'
    ctx.lineWidth = size * 0.25
    ctx.beginPath()
    ctx.moveTo(head.x - size, head.y)
    ctx.lineTo(head.x + size, head.y)
    ctx.stroke()
    ctx.lineWidth = Math.max(1.5, h * 0.01)
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#2e323c'
      ctx.beginPath()
      ctx.roundRect(
        head.x + side * size - size * 0.25,
        head.y - size * 0.5,
        size * 0.5,
        size,
        size * 0.2,
      )
      ctx.fill()
      ctx.fillStyle = PLAYING
      ctx.fillRect(
        head.x + side * size * 0.82 - size * 0.04,
        head.y - size * 0.35,
        size * 0.08,
        size * 0.7,
      )
    }
  }
}
