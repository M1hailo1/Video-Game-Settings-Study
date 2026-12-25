import { alive, cameraOf, CLIP, crateSide, goalZ, LENS, MODULE } from './mission.js'

export const MODES = ['off', 'world', 'dynamic', 'full'] // same order as settings.hud.levels
export const ELEMENTS = ['health', 'ammo', 'map', 'crosshair', 'goal', 'damage']

const CYAN = '#7fe6ee'
const AMBER = '#ffc35c'
const RED = '#ff6350'
const PANEL = 'rgba(8, 18, 24, 0.66)'
const FONT = '"Segoe UI", system-ui, sans-serif'

export const healthColor = (health) => (health < 35 ? RED : health < 65 ? AMBER : CYAN)

// the dynamic HUD shows a number only while it matters
export function wanted(mode, element, { player, changed, time }) {
  if (mode === 'full') return true
  if (mode !== 'dynamic') return false
  const since = (name) => time - changed[name]
  if (element === 'health') return since('health') < 3.5 || player.health < 35
  if (element === 'ammo') return since('ammo') < 2.5 || player.ammo <= 3
  if (element === 'crosshair') return player.aiming
  if (element === 'damage') return true
  return since('goal') < 6
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 6)
  ctx.fill()
}

function write(ctx, text, x, y, size, color, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px ${FONT}`
  ctx.textAlign = align
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

export function drawMap(ctx, size, mission) {
  const { player } = mission
  const scale = size / 24
  const at = (x, z) => [size / 2 + x * scale * 2.2, size * 0.74 + (z - player.z) * scale]
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, size, size)
  ctx.clip()
  ctx.fillStyle = 'rgba(110, 200, 215, 0.2)'
  ctx.fillRect(at(-2.2, 0)[0], 0, 4.4 * scale * 2.2, size)
  ctx.fillStyle = 'rgba(127, 230, 238, 0.6)'
  for (const side of [-2.2, 2.2]) ctx.fillRect(at(side, 0)[0] - 1, 0, 2, size)
  const index = Math.floor(-player.z / MODULE)
  for (let i = Math.max(0, index - 1); i < index + 5; i++) {
    const [x, y] = at(crateSide(i) * 1.55, -(i + 0.5) * MODULE)
    ctx.fillRect(x - scale * 1.2, y - scale * 0.7, scale * 2.4, scale * 1.4)
  }
  const [, goal] = at(0, goalZ(mission))
  ctx.fillStyle = AMBER
  ctx.fillRect(size * 0.3, Math.max(3, goal), size * 0.4, 4)
  for (const enemy of alive(mission)) {
    ctx.fillStyle = RED
    ctx.beginPath()
    ctx.arc(...at(enemy.x, enemy.z), size * 0.03, 0, Math.PI * 2)
    ctx.fill()
  }
  const [x, y] = at(player.x, player.z)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.moveTo(x, y - size * 0.06)
  ctx.lineTo(x + size * 0.04, y + size * 0.04)
  ctx.lineTo(x - size * 0.04, y + size * 0.04)
  ctx.fill()
  ctx.restore()
}

function drawHealth(ctx, w, h, { player }, labels) {
  panel(ctx, 20, h - 92, 290, 72)
  write(ctx, labels.health, 34, h - 66, 15, '#d5e6ea')
  write(ctx, Math.ceil(player.health), 296, h - 62, 24, '#ffffff', 'right', 700)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.fillRect(34, h - 50, 262, 14)
  ctx.fillStyle = healthColor(player.health)
  ctx.fillRect(34, h - 50, 2.62 * player.health, 14)
  for (let i = 0; i < player.kits; i++) {
    ctx.fillStyle = '#7ddc8c'
    ctx.fillRect(130 + i * 20, h - 74, 12, 4)
    ctx.fillRect(134 + i * 20, h - 78, 4, 12)
  }
}

function drawAmmo(ctx, w, h, { player }, labels) {
  panel(ctx, w - 210, h - 92, 190, 72)
  const color = player.ammo <= 3 ? RED : '#ffffff'
  write(ctx, player.ammo, w - 100, h - 48, 40, color, 'right', 700)
  write(ctx, `/ ${player.spare}`, w - 90, h - 48, 20, '#b7c9ce')
  const loading = player.reload > 0
  write(ctx, loading ? labels.reloading : labels.weapon, w - 34, h - 28, 13, '#b7c9ce', 'right')
}

function drawGoal(ctx, w, h, mission, labels, project) {
  const { player, goal } = mission
  const text = labels.goals[goal % labels.goals.length]
  const distance = Math.max(0, Math.round(player.z - goalZ(mission)))
  ctx.font = `600 17px ${FONT}`
  const width = ctx.measureText(text).width + 40
  panel(ctx, w / 2 - width / 2, 16, width, 38)
  write(ctx, text, w / 2, 41, 17, AMBER, 'center')
  const spot = project(0, 1.9, goalZ(mission))
  if (!spot) return
  ctx.fillStyle = AMBER
  ctx.beginPath()
  ctx.moveTo(spot.x, spot.y - 9)
  ctx.lineTo(spot.x + 9, spot.y)
  ctx.lineTo(spot.x, spot.y + 9)
  ctx.lineTo(spot.x - 9, spot.y)
  ctx.fill()
  write(ctx, `${distance} m`, spot.x, spot.y - 16, 14, AMBER, 'center')
}

function drawCrosshair(ctx, w, h, { player }) {
  const x = w / 2 + (player.aim.x / LENS) * (h / 2)
  const y = h / 2 - (player.aim.y / LENS) * (h / 2)
  const gap = 7 + player.cooldown * 26
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    ctx.moveTo(x + dx * gap, y + dy * gap)
    ctx.lineTo(x + dx * (gap + 11), y + dy * (gap + 11))
  }
  ctx.stroke()
}

function drawDamage(ctx, w, h, mission, labels, project, dynamic) {
  for (const enemy of alive(mission)) {
    const spot = project(enemy.x, 2.15, enemy.z)
    if (!spot || (dynamic && enemy.hurt > 3)) continue
    const width = Math.min(110, 420 / spot.depth)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(spot.x - width / 2 - 2, spot.y - 2, width + 4, 10)
    ctx.fillStyle = RED
    ctx.fillRect(spot.x - width / 2, spot.y, (width * enemy.health) / 100, 6)
  }
  ctx.save()
  for (const hit of mission.hits) {
    const spot = project(hit.x + 0.3, hit.y + 0.35 + hit.since * 0.7, hit.z)
    if (!spot) continue
    ctx.globalAlpha *= Math.min(1, (0.9 - hit.since) * 3)
    write(
      ctx,
      hit.amount,
      spot.x,
      spot.y,
      hit.limb ? 30 : 22,
      hit.limb ? AMBER : '#fff',
      'left',
      800,
    )
  }
  ctx.restore()
}

// draws in CSS pixels of a 795 pixels tall screen, so it looks the same on every size
export function drawHud(ctx, width, height, { mission, labels, strengths, opacity, dynamic }) {
  const scale = height / 795
  const [w, h] = [width / scale, 795]
  const eye = cameraOf(mission.player)
  const project = (x, y, z) => {
    const depth = eye.z - z
    if (depth < 0.8) return null
    const size = h / 2 / LENS / depth
    return { x: w / 2 + (x - eye.x) * size, y: h / 2 - (y - eye.y) * size, depth }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.scale(scale, scale)
  ctx.textBaseline = 'alphabetic'
  const part = (name, draw) => {
    if (strengths[name] < 0.02) return
    ctx.save()
    ctx.globalAlpha = strengths[name] * opacity
    draw()
    ctx.restore()
  }
  part('damage', () => drawDamage(ctx, w, h, mission, labels, project, dynamic))
  part('goal', () => drawGoal(ctx, w, h, mission, labels, project))
  part('map', () => {
    panel(ctx, 20, 64, 190, 190)
    ctx.translate(26, 70)
    drawMap(ctx, 178, mission)
  })
  part('health', () => drawHealth(ctx, w, h, mission, labels))
  part('ammo', () => drawAmmo(ctx, w, h, mission, labels))
  part('crosshair', () => drawCrosshair(ctx, w, h, mission))
}

// the number that floats above the weapon
export function drawHologram(ctx, size, { player }) {
  ctx.clearRect(0, 0, size, size)
  const color = player.ammo <= 3 ? RED : CYAN
  ctx.strokeStyle = color
  ctx.lineWidth = size * 0.06
  const loaded = player.reload > 0 ? 0 : player.ammo / CLIP
  ctx.globalAlpha = 0.25
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size * 0.42, -Math.PI / 2, -Math.PI / 2 + loaded * Math.PI * 2)
  ctx.stroke()
  ctx.textBaseline = 'middle'
  const text = player.reload > 0 ? '···' : player.ammo
  write(ctx, text, size / 2, size * 0.54, size * 0.46, color, 'center', 700)
}
