// the aiming model: no three.js in here, so it also runs in a plain Node script for tuning

export const EYE = 1.6
export const FOV = 60
export const ADS_FOV = 40
const MAX_YAW_RATE = 2.6 // rad/s at full stick, from the hip
const MAX_PITCH_RATE = 1.6
const ADS_RATE = 0.55
const FIRE_INTERVAL = 0.125
const SNAP_TIME = 0.15
const SNAP_REACH = 3 // in bubbles
const PULL = 6 // per second, how fast magnetism closes the gap to the centre
const MAX_YAW = 0.75
// hitbox of a dummy, in metres from its feet
export const BODY = { halfWidth: 0.28, bottom: 0.5, top: 1.85, chest: 1.3 }
// the bubble never gets smaller than this on screen, so far targets keep a usable zone
const BUBBLE_METRES = 1
const BUBBLE_MIN_ANGLE = 0.045

// strafing dummies: x0 and z in metres, range of the strafe, omega in rad/s
export const TARGETS = [
  { x: -4, z: -12, range: 2.4, omega: 1.45, phase: 0 },
  { x: 3, z: -18, range: 3, omega: 1.15, phase: 1.3 },
  { x: -2.5, z: -26, range: 3.5, omega: 0.95, phase: 2.1 },
  { x: 5.5, z: -34, range: 4, omega: 0.8, phase: 0.6 },
]

export const PRESETS = {
  off: { slowdown: 0, magnetism: 0, snap: 0 },
  low: { slowdown: 30, magnetism: 25, snap: 30 },
  standard: { slowdown: 50, magnetism: 50, snap: 60 },
  high: { slowdown: 75, magnetism: 80, snap: 90 },
}

// a quick jink on top of the slow strafe, so the motion isn't perfectly predictable
export function targetX(target, time) {
  const t = time * target.omega + target.phase
  return target.x + target.range * (Math.sin(t) + 0.25 * Math.sin(t * 2.7 + 1))
}

function anglesTo(x, y, z) {
  return { yaw: Math.atan2(x, -z), pitch: Math.atan2(y - EYE, Math.hypot(x, z)) }
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

export function direction(yaw, pitch) {
  const c = Math.cos(pitch)
  return [Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c]
}

// where the crosshair's ray crosses the target's plane, or null if it misses the body
function hitPoint(yaw, pitch, x, z) {
  const [dx, dy, dz] = direction(yaw, pitch)
  if (dz >= 0) return null
  const t = z / dz
  const px = dx * t
  const py = EYE + dy * t
  const inside = Math.abs(px - x) < BODY.halfWidth && py > BODY.bottom && py < BODY.top
  return inside ? [px, py, z] : null
}

export const bubbleAngle = (distance) => Math.max(BUBBLE_METRES / distance, BUBBLE_MIN_ANGLE)

const emptyStats = () => ({
  shots: 0,
  hits: 0,
  onTarget: 0,
  elapsed: 0,
  acquired: 0,
  acquireTime: 0,
})

// settings are 0-100 like the sliders; input = { x, y, ads, fire }, stick values -1..1
export function createAim() {
  const state = {
    yaw: 0,
    pitch: -0.02,
    zoom: 0,
    time: 0,
    cooldown: 0,
    snapLeft: 0,
    snapTarget: -1,
    wasAds: false,
    targets: TARGETS.map(() => ({ x: 0, yaw: 0, pitch: 0, yawRate: 0, distance: 1, inside: 0 })),
    stats: emptyStats(),
    aimedAt: -1,
    hit: -1,
    shots: [],
  }

  function updateTargets(dt) {
    TARGETS.forEach((target, i) => {
      const info = state.targets[i]
      const x = targetX(target, state.time)
      const { yaw, pitch } = anglesTo(x, BODY.chest, target.z)
      info.yawRate = dt > 0 ? wrap(yaw - info.yaw) / dt : 0
      Object.assign(info, { x, yaw, pitch, distance: Math.hypot(x, target.z) })
    })
  }
  updateTargets(0)

  function step(dt, input, settings) {
    state.time += dt
    updateTargets(dt)
    const slowdown = settings.slowdown / 100
    const magnetism = settings.magnetism / 100
    const snap = settings.snap / 100

    // the closest target whose bubble the crosshair is in; inside: 1 at the centre, 0 at the edge
    let best = -1
    for (const [i, info] of state.targets.entries()) {
      const d = Math.hypot(wrap(info.yaw - state.yaw), info.pitch - state.pitch)
      info.inside = Math.max(0, 1 - d / bubbleAngle(info.distance))
      if (info.inside > 0 && (best === -1 || info.inside > state.targets[best].inside)) best = i
    }

    // a squared response curve, like most games use for sticks
    const ads = state.zoom > 0.5
    const scale = ads ? ADS_RATE : 1
    let yawRate = input.x * Math.abs(input.x) * MAX_YAW_RATE * scale
    let pitchRate = input.y * Math.abs(input.y) * MAX_PITCH_RATE * scale

    if (best !== -1) {
      const info = state.targets[best]
      const strength = Math.min(1, info.inside * 2)
      // slowdown only brakes movement away from the target's centre, so catching up stays quick
      const friction = 1 - slowdown * 0.85 * strength
      if (yawRate * wrap(info.yaw - state.yaw) < 0) yawRate *= friction
      if (pitchRate * (info.pitch - state.pitch) < 0) pitchRate *= friction
      // magnetism follows the target's movement and pulls gently towards its centre,
      // but only while the player is moving the stick, as most games do
      if (Math.hypot(input.x, input.y) > 0.1) {
        const pull = magnetism * strength
        yawRate += (info.yawRate + wrap(info.yaw - state.yaw) * PULL) * pull
        pitchRate += (info.pitch - state.pitch) * PULL * pull
      }
    }

    // snap: pressing aim near a target turns part of the way onto it over a short time
    if (input.ads && !state.wasAds && snap > 0) {
      let closest = -1
      let closestAngle = Infinity
      for (const [i, info] of state.targets.entries()) {
        const d = Math.hypot(wrap(info.yaw - state.yaw), info.pitch - state.pitch)
        if (d < bubbleAngle(info.distance) * SNAP_REACH && d < closestAngle)
          [closest, closestAngle] = [i, d]
      }
      if (closest !== -1) [state.snapTarget, state.snapLeft] = [closest, SNAP_TIME]
    }
    if (input.ads && !state.wasAds) state.aimedAt = state.time
    state.wasAds = input.ads
    if (state.snapLeft > 0) {
      const info = state.targets[state.snapTarget]
      const share = snap * Math.min(1, dt / state.snapLeft)
      state.yaw += wrap(info.yaw - state.yaw) * share
      state.pitch += (info.pitch - state.pitch) * share
      state.snapLeft -= dt
    }

    // the range is only so wide, so the view stops at its walls
    state.yaw = clamp(state.yaw + yawRate * dt, -MAX_YAW, MAX_YAW)
    state.pitch = clamp(state.pitch + pitchRate * dt, -0.5, 0.5)
    state.zoom = clamp(state.zoom + (input.ads ? dt : -dt) / 0.12, 0, 1)

    const hit = state.targets.findIndex((info, i) =>
      hitPoint(state.yaw, state.pitch, info.x, TARGETS[i].z),
    )
    state.hit = hit
    state.stats.elapsed += dt
    if (hit !== -1) state.stats.onTarget += dt
    // time from pressing aim to the crosshair first touching a target
    if (hit !== -1 && state.aimedAt >= 0 && input.ads) {
      state.stats.acquired++
      state.stats.acquireTime += state.time - state.aimedAt
      state.aimedAt = -1
    }

    state.shots.length = 0
    state.cooldown -= dt
    if (input.fire && state.cooldown <= 0) {
      state.cooldown = FIRE_INTERVAL
      state.stats.shots++
      if (hit !== -1) state.stats.hits++
      state.shots.push({ target: hit })
    }
    return state
  }

  function resetStats() {
    state.stats = emptyStats()
  }

  return { state, step, resetStats }
}

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const REACTION = 0.2 // s before the bot sees where a target went
const SWITCH_EVERY = 3
const THUMB_SPEED = 7 // how fast the stick can move, full range per second
const SHAKE = 0.4 // how far the thumb drifts, in stick units
const SHAKE_TIME = 0.3

// a pretend controller player: late reactions, a shaky thumb, and no idea the assist exists,
// so it moves the stick the same way whatever the settings are
export function createBot(seed = 7) {
  const random = mulberry32(seed)
  const history = []
  let target = 0
  let timer = 0
  let stick = { x: 0, y: 0 }
  let shake = { x: 0, y: 0 }
  let ads = false

  function step(dt, state) {
    timer += dt
    if (timer > SWITCH_EVERY) {
      timer = 0
      target = (target + 1) % TARGETS.length
      ads = false
      history.length = 0
    }
    const info = state.targets[target]
    history.push({ time: state.time, yaw: info.yaw, pitch: info.pitch, rate: info.yawRate })
    while (history.length > 2 && history[1].time <= state.time - REACTION) history.shift()
    const seen = history[0]

    // aims where it thinks the target is now, guessing a little ahead
    const errorYaw = wrap(seen.yaw + seen.rate * REACTION * 0.7 - state.yaw)
    const errorPitch = seen.pitch - state.pitch
    const lateral = Math.abs(errorYaw) * info.distance

    const scale = state.zoom > 0.5 ? ADS_RATE : 1
    const wantYaw = errorYaw * 5 + seen.rate * 0.8
    const wantPitch = errorPitch * 5
    const toStick = (rate, max) => clamp(Math.sign(rate) * Math.sqrt(Math.abs(rate) / max), -1, 1)
    const goal = {
      x: toStick(wantYaw, MAX_YAW_RATE * scale),
      y: toStick(wantPitch, MAX_PITCH_RATE * scale),
    }

    // the thumb wanders around where it means to be, slowly enough to feel like drift, not jitter
    const keep = Math.exp(-dt / SHAKE_TIME)
    const kick = SHAKE * Math.sqrt(1 - keep * keep) * Math.sqrt(3)
    const wobble = (value) => value * keep + (random() * 2 - 1) * kick
    shake = { x: wobble(shake.x), y: wobble(shake.y) }
    const move = THUMB_SPEED * dt
    stick = {
      x: stick.x + clamp(goal.x - stick.x, -move, move),
      y: stick.y + clamp(goal.y - stick.y, -move, move),
    }

    if (!ads && lateral < 3) ads = true
    return {
      x: clamp(stick.x + shake.x, -1, 1),
      y: clamp(stick.y + shake.y * 0.5, -1, 1),
      ads,
      fire: ads && lateral < 1,
    }
  }

  return { step }
}
