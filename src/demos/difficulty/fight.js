// the rules of the knife fight, without any graphics. Distances are in meters, times in seconds
export const LEVELS = ['easy', 'normal', 'hard']
export const SKILLS = ['beginner', 'average', 'expert']
export const ENEMIES = 4
export const ARENA = 6.5
export const HEALTH = 100
export const STEP = 1 / 60

// health and damage are plain numbers, the other three change how the enemies behave
export const RULES = {
  easy: { health: 40, damage: 8, attackers: 1, warning: 0.95, pause: 1.6 },
  normal: { health: 60, damage: 12, attackers: 2, warning: 0.7, pause: 1.6 },
  hard: { health: 80, damage: 14, attackers: 3, warning: 0.55, pause: 1.4 },
}

export const LIMITS = {
  health: { min: 20, max: 160, step: 20 },
  damage: { min: 5, max: 50, step: 1 },
  attackers: { min: 1, max: ENEMIES, step: 1 },
  warning: { min: 0.3, max: 1.3, step: 0.05 },
  pause: { min: 0.2, max: 2.5, step: 0.1 },
}

const ATTACK = { hitAt: 0.18, length: 0.5, range: 2, damage: 10 }
export const PARRY = { window: 0.28, length: 0.5 }
const STAGGER = 1.3
const OPEN_BONUS = 2 // a parried enemy takes double damage
const STRIKE_RANGE = 2.1
const RING = 3.3
const RUN = 3.8
const END_PAUSE = 2.4

// how a simulated player sees and moves: [average, spread] in seconds
const BOTS = {
  beginner: { reaction: [0.48, 0.13], timing: [0, 0.13], misses: 0.22, rest: 0.45, greedy: 0.5 },
  average: { reaction: [0.36, 0.08], timing: [0, 0.08], misses: 0.08, rest: 0.22, greedy: 0.2 },
  expert: { reaction: [0.26, 0.045], timing: [0, 0.04], misses: 0.02, rest: 0.08, greedy: 0.04 },
}

export function createRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const spread = (random, [middle, width]) =>
  middle + width * (random() + random() + random() + random() - 2) * 1.73

// 0 = easy, 1 = normal, 2 = hard, and everything in between for the adaptive level
export function rulesAt(position) {
  const from = Math.min(1, Math.floor(position))
  const a = RULES[LEVELS[from]]
  const b = RULES[LEVELS[from + 1]]
  const mix = (name) => a[name] + (b[name] - a[name]) * (position - from)
  return {
    health: Math.round(mix('health') / 20) * 20,
    damage: Math.round(mix('damage')),
    attackers: Math.round(mix('attackers')),
    warning: mix('warning'),
    pause: mix('pause'),
  }
}

export function createFight(rules, random, adaptive = null) {
  const start = adaptive === null ? rules : rulesAt(adaptive)
  return {
    random,
    rules: start,
    adaptive,
    time: 0,
    result: null,
    ended: 0,
    nextAttack: 1.2,
    hits: 0,
    parries: 0,
    player: { x: 0, z: 0, angle: 0, health: HEALTH, action: null, since: 0, hurt: 9, speed: 0 },
    enemies: Array.from({ length: ENEMIES }, (_, i) => {
      const angle = ((i + 0.5) / ENEMIES) * Math.PI * 2
      return {
        x: Math.sin(angle) * 4.6,
        z: Math.cos(angle) * 4.6,
        angle: angle + Math.PI,
        health: start.health,
        full: start.health,
        state: 'wait',
        since: 0,
        rest: random() * 0.6,
        hurt: 9,
        speed: 0,
      }
    }),
    bot: { seen: new Map(), rest: 0 },
  }
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z)

function turn(body, angle, amount) {
  const gap = Math.atan2(Math.sin(angle - body.angle), Math.cos(angle - body.angle))
  body.angle += Math.max(-amount, Math.min(amount, gap))
}

function move(body, x, z, speed, dt) {
  const length = Math.hypot(x, z)
  if (length < 0.001) return
  const part = Math.min(1, length) * speed
  body.x += (x / length) * part * dt
  body.z += (z / length) * part * dt
  body.speed = part
  const out = Math.hypot(body.x, body.z) / ARENA
  if (out > 1) {
    body.x /= out
    body.z /= out
  }
}

const nearest = (from, list) =>
  list.reduce((best, e) => (!best || distance(from, e) < distance(from, best) ? e : best), null)

const alive = (fight) => fight.enemies.filter((enemy) => enemy.health > 0)
const setState = (enemy, state) => {
  enemy.state = state
  enemy.since = 0
}

// eases off when the player struggles and pushes back when it goes well
function adapt(fight, change) {
  if (fight.adaptive === null) return
  fight.adaptive = Math.max(0, Math.min(2, fight.adaptive + change))
  const before = fight.rules
  fight.rules = rulesAt(fight.adaptive)
  // enemies already in the fight keep their wounds, only their size of health changes
  for (const enemy of alive(fight)) {
    enemy.health *= fight.rules.health / before.health
    enemy.full = fight.rules.health
  }
}

function playerHits(fight) {
  const { player } = fight
  const target = nearest(player, alive(fight))
  if (!target || distance(player, target) > ATTACK.range) return
  const open = target.state === 'stagger'
  target.health -= ATTACK.damage * (open ? OPEN_BONUS : 1)
  target.hurt = 0
  if (target.health <= 0.5) {
    target.health = 0
    setState(target, 'dead')
    adapt(fight, 0.24)
  }
}

function enemyStrikes(fight, enemy) {
  const { player } = fight
  if (distance(player, enemy) > STRIKE_RANGE) return setState(enemy, 'recover')
  if (player.action === 'parry' && player.since <= PARRY.window) {
    fight.parries++
    adapt(fight, 0.04)
    return setState(enemy, 'stagger')
  }
  player.health = Math.max(0, player.health - fight.rules.damage)
  player.hurt = 0
  fight.hits++
  adapt(fight, player.health < HEALTH / 2 ? -0.22 : -0.14)
  return setState(enemy, 'recover')
}

function stepEnemy(fight, enemy, index, dt) {
  const { player, rules, random } = fight
  enemy.since += dt
  enemy.hurt += dt
  enemy.speed = 0
  if (enemy.state === 'dead') return
  if (enemy.state !== 'stagger') turn(enemy, facing(enemy, player), 7 * dt)
  const gap = distance(enemy, player)

  if (enemy.state === 'wait') {
    enemy.rest -= dt
    // everyone keeps their own place around the player and walks in a slow circle
    const slot = (index / ENEMIES) * Math.PI * 2 + fight.time * 0.22
    move(
      enemy,
      player.x + Math.sin(slot) * RING - enemy.x,
      player.z + Math.cos(slot) * RING - enemy.z,
      2.3,
      dt,
    )
  } else if (enemy.state === 'approach') {
    if (gap > 1.55) move(enemy, player.x - enemy.x, player.z - enemy.z, 3.6, dt)
    else setState(enemy, 'warning')
  } else if (enemy.state === 'warning') {
    // a short step keeps up with a player who only backs off a little
    if (gap > 1.6) move(enemy, player.x - enemy.x, player.z - enemy.z, 2.2, dt)
    if (enemy.since >= (enemy.warning ??= rules.warning)) {
      enemy.warning = undefined
      enemyStrikes(fight, enemy)
    }
  } else if (enemy.since > (enemy.state === 'stagger' ? STAGGER : 0.45)) {
    setState(enemy, 'wait')
    enemy.rest = rules.pause * (0.6 + random() * 0.8)
  }
}

// the "queue": only a few enemies may attack at once, the others wait for their turn
function giveTurns(fight) {
  const { rules, random } = fight
  if (fight.time < fight.nextAttack) return
  const busy = fight.enemies.filter((e) => ['approach', 'warning'].includes(e.state)).length
  const ready = fight.enemies.filter((e) => e.state === 'wait' && e.rest <= 0)
  if (busy >= rules.attackers || !ready.length) return
  setState(ready[Math.floor(random() * ready.length)], 'approach')
  fight.nextAttack = fight.time + rules.pause * (0.35 + random() * 0.5)
}

// input = { x, z, attack, parry }
export function step(fight, input, dt = STEP) {
  fight.time += dt
  if (fight.result) {
    fight.ended += dt
    for (const enemy of fight.enemies) {
      enemy.since += dt
      enemy.hurt += dt
      enemy.speed = 0
    }
    fight.player.speed = 0
    return
  }

  const { player } = fight
  player.since += dt
  player.hurt += dt
  player.speed = 0
  const target = nearest(player, alive(fight))
  if (player.action === 'attack') {
    if (!player.landed && player.since >= ATTACK.hitAt) {
      player.landed = true
      playerHits(fight)
    }
    if (player.since >= ATTACK.length) player.action = null
  } else if (player.action === 'parry' && player.since >= PARRY.length) player.action = null

  if (!player.action && (input.parry || input.attack)) {
    player.action = input.parry ? 'parry' : 'attack'
    player.since = 0
    player.landed = false
  }
  move(player, input.x, input.z, player.action ? RUN * 0.35 : RUN, dt)
  if (target) turn(player, facing(player, target), 12 * dt)

  giveTurns(fight)
  fight.enemies.forEach((enemy, i) => stepEnemy(fight, enemy, i, dt))

  // nobody stands inside anybody else
  const bodies = [player, ...alive(fight)]
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const gap = distance(bodies[i], bodies[j])
      const overlap = 1 - gap
      if (overlap <= 0 || gap < 0.001) continue
      const x = ((bodies[j].x - bodies[i].x) / gap) * overlap
      const z = ((bodies[j].z - bodies[i].z) / gap) * overlap
      const share = i === 0 ? 0 : 0.5
      bodies[i].x -= x * share
      bodies[i].z -= z * share
      bodies[j].x += x * (1 - share)
      bodies[j].z += z * (1 - share)
    }
  }

  if (player.health <= 0) fight.result = 'lost'
  else if (!alive(fight).length) fight.result = 'won'
}

export const isOver = (fight) => fight.result && fight.ended > END_PAUSE

// plays with the same buttons as a person: it notices a raised knife late and mistimes the parry
export function playBot(fight, skill, dt = STEP) {
  const { player, bot, random } = fight
  const { reaction, timing, misses, rest, greedy } = BOTS[skill]
  const input = { x: 0, z: 0, attack: false, parry: false }
  if (fight.result) return input
  bot.rest -= dt

  let danger = Infinity
  for (const enemy of fight.enemies) {
    if (enemy.state !== 'warning') {
      bot.seen.delete(enemy)
      continue
    }
    if (!bot.seen.has(enemy)) {
      bot.seen.set(enemy, {
        after: random() < misses ? Infinity : Math.max(0.12, spread(random, reaction)),
        // aims for the knife to land in the middle of the parry
        early: PARRY.window / 2 + spread(random, timing),
        ignore: random() < greedy,
      })
    }
    const plan = bot.seen.get(enemy)
    if (enemy.since < plan.after) continue
    const left = (enemy.warning ?? fight.rules.warning) - enemy.since
    if (left <= plan.early && !player.action) input.parry = true
    if (!plan.ignore) danger = Math.min(danger, left - plan.early)
  }
  if (input.parry) return input

  const targets = alive(fight)
  const open = targets.filter((enemy) => enemy.state === 'stagger')
  const target = nearest(player, open.length ? open : targets)
  if (!target) return input
  const gap = distance(player, target)
  if (gap > 1.5) {
    // walks in only as far as the edge of the group, unless somebody is open
    const pull = open.length || gap < 2.6 ? 1 : 0.55
    input.x = ((target.x - player.x) / gap) * pull
    input.z = ((target.z - player.z) / gap) * pull
  }
  if (gap < ATTACK.range - 0.1 && bot.rest <= 0 && !player.action && danger > ATTACK.length) {
    input.attack = true
    bot.rest = ATTACK.length + rest * (0.5 + random())
  }
  return input
}

// one whole fight without drawing it
export function simulate(rules, skill, seed, adaptive = null) {
  const fight = createFight(rules, createRandom(seed), adaptive)
  while (!fight.result && fight.time < 180) step(fight, playBot(fight, skill))
  return { won: fight.result === 'won', time: fight.time, adaptive: fight.adaptive }
}
