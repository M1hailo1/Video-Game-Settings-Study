export const STEP = 1 / 60
export const CLIP = 12
export const MODULE = 6 // length of one piece of the corridor
export const MISSION = 48 // distance between two goals
export const LENS = Math.tan((54 / 2) * (Math.PI / 180))
export const CROUCHED_CRATE = 0.75
const WALL = 1.75
const RELOAD = 1.3
const COOLDOWN = 0.38
const REACH = 1.35
const START_HEALTH = 100

export const cameraOf = ({ x, z }) => ({ x: x * 0.75 + 0.62, y: 1.75, z: z + 2.55 })

// the free way between the crates, also drawn as the line on the floor
export const pathX = (z) => 0.55 * Math.sin(z * 0.26)
export const crateSide = (index) => (pathX(-(index + 0.5) * MODULE) > 0 ? -1 : 1)

const near = (from, to, step) => from + Math.max(-step, Math.min(step, to - from))

export function createMission(random = Math.random) {
  return {
    random,
    time: 0,
    goal: 0,
    nextWave: -9,
    enemies: [],
    hits: [],
    kills: 0,
    dead: 0,
    player: {
      x: 0,
      z: 0,
      speed: 0,
      health: START_HEALTH,
      ammo: CLIP,
      spare: 36,
      kits: 1,
      reload: 0,
      cooldown: 0,
      aim: { x: 0, y: -0.05 },
      aiming: false,
    },
    // when something last changed, so the dynamic HUD knows what matters now
    changed: { health: -99, ammo: -99, goal: 0, fight: 0 },
    bot: { wobble: random() * 9 },
  }
}

export const goalZ = ({ goal }) => -(goal + 1) * MISSION
export const alive = ({ enemies }) => enemies.filter(({ state }) => state !== 'dead')

function spawn(mission) {
  const { random, player } = mission
  const count = 2 + Math.floor(random() * 2.5)
  for (let i = 0; i < count; i++) {
    mission.enemies.push({
      id: random(),
      x: (random() - 0.5) * 2.4,
      z: player.z - 13 - i * 1.3 - random() * 1.5,
      health: 100,
      state: 'walk',
      since: 0,
      hurt: 9,
      pace: 1.9 + random() * 0.8,
    })
  }
  mission.nextWave = player.z - 17 - random() * 6
}

function shoot(mission) {
  const { player, enemies, random, time, changed } = mission
  player.ammo--
  player.cooldown = COOLDOWN
  changed.ammo = changed.fight = time
  const eye = cameraOf(player)
  let target = null
  for (const enemy of enemies) {
    const depth = eye.z - enemy.z
    if (enemy.state === 'dead' || enemy.z > player.z - 0.2) continue
    const side = eye.x + player.aim.x * depth - enemy.x
    const height = eye.y + player.aim.y * depth
    if (Math.abs(side) > 0.48 || height < 0.05 || height > 1.95) continue
    if (!target || enemy.z > target.enemy.z) {
      target = { enemy, limb: Math.abs(side) > 0.2 && height > 0.8, side, height }
    }
  }
  if (!target) return
  const { enemy, limb, height } = target
  const amount = Math.round((limb ? 42 : 24) + random() * 9)
  enemy.health -= amount
  enemy.hurt = 0
  mission.hits.push({ id: random(), x: enemy.x, y: height, z: enemy.z, amount, limb, since: 0 })
  if (enemy.health > 0) return
  Object.assign(enemy, { state: 'dead', since: 0, health: 0 })
  mission.kills++
  player.spare = Math.min(48, player.spare + 5)
  if (mission.kills % 4 === 0) player.kits = Math.min(3, player.kits + 1)
}

function hurt(mission, amount) {
  const { player, changed, time } = mission
  player.health = Math.max(0, player.health - amount)
  changed.health = changed.fight = time
  if (player.health === 0) mission.dead = STEP
}

function movePlayer(mission, input) {
  const { player } = mission
  const pace = player.aiming ? 1.5 : 2.5
  const before = player.z
  player.x += input.x * pace * STEP
  player.z = Math.min(0, player.z + input.z * pace * STEP)
  player.speed = Math.hypot(input.x, input.z) * pace
  const index = Math.floor(-player.z / MODULE)
  const middle = -(index + 0.5) * MODULE
  const side = crateSide(index)
  let [left, right] = [-WALL, WALL]
  if (Math.abs(player.z - middle) < 1) {
    // walking straight into a crate stops you, being beside it doesn't push you away
    const inside = player.x * side > CROUCHED_CRATE
    if (inside && Math.abs(before - middle) >= 1) player.z = before
    else if (side > 0) right = CROUCHED_CRATE
    else left = -CROUCHED_CRATE
  }
  player.x = Math.max(left, Math.min(right, player.x))
}

function moveEnemy(mission, enemy) {
  const { player } = mission
  enemy.since += STEP
  enemy.hurt += STEP
  if (enemy.state === 'dead') return
  const distance = Math.hypot(player.x - enemy.x, player.z - enemy.z)
  if (enemy.state === 'strike') {
    if (enemy.since >= 0.45 && !enemy.landed) {
      enemy.landed = true
      if (distance < REACH + 0.35) hurt(mission, 9 + Math.floor(mission.random() * 6))
    }
    if (enemy.since > 1.6) Object.assign(enemy, { state: 'walk', since: 0 })
    return
  }
  if (distance < REACH) {
    Object.assign(enemy, { state: 'strike', since: 0, landed: false })
    return
  }
  // a hit slows it down for a moment
  const pace = enemy.pace * (enemy.hurt < 0.4 ? 0.15 : 1) * STEP
  enemy.x += ((player.x - enemy.x) / distance) * pace
  enemy.z += ((player.z - enemy.z) / distance) * pace
}

// behind the player's back they couldn't be seen or hit
function keepInFront(mission) {
  const { player } = mission
  const standing = alive(mission)
  for (const enemy of standing) {
    for (const other of standing) {
      const gap = enemy.x - other.x
      if (enemy === other || Math.abs(enemy.z - other.z) > 0.6 || Math.abs(gap) > 0.65) continue
      enemy.x += Math.sign(gap || enemy.id - other.id) * STEP * 0.6
    }
    enemy.x = Math.max(-1.75, Math.min(1.75, enemy.x))
    enemy.z = Math.min(enemy.z, player.z - 0.85)
  }
}

export function step(mission, input) {
  mission.time += STEP
  const { player, changed, time } = mission
  if (mission.dead) {
    mission.dead += STEP
    return
  }
  if (player.z < mission.nextWave || (!alive(mission).length && time - changed.fight > 7)) {
    spawn(mission)
    changed.fight = time - 3
  }

  player.aim = input.aim
  player.aiming = Boolean(input.aiming)
  player.cooldown = Math.max(0, player.cooldown - STEP)
  movePlayer(mission, input)

  if (player.reload > 0) {
    player.reload -= STEP
    if (player.reload <= 0) {
      const loaded = Math.min(CLIP - player.ammo, player.spare)
      player.ammo += loaded
      player.spare -= loaded
      changed.ammo = time
    }
  } else if ((input.reload || (input.fire && !player.ammo)) && player.ammo < CLIP && player.spare) {
    player.reload = RELOAD
    changed.ammo = time
  } else if (input.fire && player.ammo && !player.cooldown) shoot(mission)

  if (input.heal && player.kits && player.health < START_HEALTH) {
    player.kits--
    player.health = Math.min(START_HEALTH, player.health + 45)
    changed.health = time
  }

  for (const enemy of mission.enemies) moveEnemy(mission, enemy)
  keepInFront(mission)
  mission.enemies = mission.enemies.filter(
    ({ state, since, z }) => (state !== 'dead' || since < 3) && z < player.z + 5,
  )
  for (const hit of mission.hits) hit.since += STEP
  mission.hits = mission.hits.filter(({ since }) => since < 0.9)

  if (player.z < goalZ(mission) + 0.5) {
    mission.goal++
    player.spare = Math.min(48, player.spare + 12)
    player.kits = Math.min(3, player.kits + 1)
    changed.goal = time
  }
}

export function playBot(mission) {
  const { player, time, bot } = mission
  const eye = cameraOf(player)
  const target = alive(mission)
    .filter(({ z }) => z < player.z - 0.3)
    .sort((a, b) => b.z - a.z)[0]
  const depth = target ? eye.z - target.z : 9
  const close = target && player.z - target.z < 9.5
  const wobble = Math.sin(time * 2.1 + bot.wobble) * 0.045
  const goal = close
    ? { x: (target.x - eye.x + 0.24) / depth + wobble, y: (1.15 - eye.y) / depth + wobble * 0.7 }
    : { x: -0.03 + wobble * 2, y: -0.06 }
  const aim = {
    x: near(player.aim.x, goal.x, 0.34 * STEP),
    y: near(player.aim.y, goal.y, 0.4 * STEP),
  }
  const ready = Math.abs(aim.x - goal.x) < 0.02 && Math.abs(aim.y - goal.y) < 0.03
  const threat = target ? player.z - target.z : 99
  const ahead = pathX(player.z - 0.8) - player.x
  return {
    aim,
    aiming: close,
    fire: close && ready && Math.sin(time * 1.3 + bot.wobble) > -0.35,
    reload: player.ammo <= (close ? 0 : 5),
    heal: player.health < 38,
    x: Math.max(-1, Math.min(1, ahead * 4)) * (close ? 0.3 : 1),
    z: threat < 2.6 && player.health < 60 ? 0.5 : close ? 0 : -1,
  }
}
