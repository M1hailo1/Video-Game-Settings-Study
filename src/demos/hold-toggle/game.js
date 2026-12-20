// the rules of the obstacle course, without any graphics. Distances are in meters
export const ACTIONS = ['sprint', 'crouch', 'aim']
export const WIND = [6, 20]
export const TUNNEL = [25, 32]
export const SHOOT_FROM = 37
export const GATE = 41
export const FINISH = 45

const WALK = 2.2
const SPEED = { sprint: 5, crouch: 1.5, aim: 1.2 }
const WIND_FORCE = 2.6
const AIM_TIME = 3.5 // seconds
const PAUSE = 1.5
const BOT_TAP = 0.12

const none = () => Object.fromEntries(ACTIONS.map((action) => [action, false]))

export function createGame(last = null) {
  return {
    x: 0,
    pressed: none(),
    active: none(),
    aimed: 0,
    finished: 0,
    held: 0,
    presses: 0,
    time: 0,
    tapUntil: 0,
    last,
  }
}

export function press(game, action, modes) {
  if (game.pressed[action] || game.finished) return
  game.pressed[action] = true
  game.presses++
  const turnOn = modes[action] === 'hold' || !game.active[action]
  if (turnOn) {
    // you can't do two at once, so a new one ends whatever was left on
    for (const other of ACTIONS) if (!game.pressed[other]) game.active[other] = false
  }
  game.active[action] = turnOn
}

export function release(game, action, modes) {
  game.pressed[action] = false
  if (modes[action] === 'hold') game.active[action] = false
}

const inside = (x, [from, to]) => x >= from && x < to

// the action that the current obstacle asks for
export function neededAction({ x, aimed }) {
  if (inside(x, WIND)) return 'sprint'
  if (inside(x, TUNNEL)) return 'crouch'
  if (x >= SHOOT_FROM && aimed < AIM_TIME) return 'aim'
  return null
}

export function taskOf(game) {
  if (game.finished) return 'done'
  const needed = neededAction(game)
  if (needed) return needed
  return ACTIONS.some((action) => game.active[action]) ? 'forgot' : 'walk'
}

export const aimProgress = (game) => Math.min(game.aimed / AIM_TIME, 1)

function speedOf(game) {
  const action = ['crouch', 'aim', 'sprint'].find((name) => game.active[name])
  let speed = action ? SPEED[action] : WALK
  if (inside(game.x, WIND)) speed -= WIND_FORCE
  if (inside(game.x, TUNNEL) && !game.active.crouch) speed = 0
  if (neededAction(game) === 'aim') speed = 0
  return speed
}

// moves everything by dt seconds, returns the game to continue with
export function step(game, dt) {
  if (game.finished) {
    game.finished += dt
    if (game.finished < PAUSE) return game
    const { held, presses, time } = game
    return createGame({ held, presses, time })
  }
  game.time += dt
  game.held += dt * ACTIONS.filter((action) => game.pressed[action]).length
  if (neededAction(game) === 'aim' && game.active.aim) game.aimed += dt

  const inWind = inside(game.x, WIND)
  game.x += speedOf(game) * dt
  // the wind only pushes back to where it starts
  if (inWind) game.x = Math.max(game.x, WIND[0])
  if (game.x >= FINISH) {
    game.finished = dt
    game.pressed = none()
    game.active = none()
  }
  return game
}

// plays with the same buttons and rules as a person
export function playBot(game, modes) {
  if (game.finished) return
  const needed = neededAction(game)
  for (const action of ACTIONS) {
    const want = action === needed
    if (modes[action] === 'hold') {
      if (want) press(game, action, modes)
      else if (game.pressed[action]) release(game, action, modes)
    } else if (game.pressed[action]) {
      if (game.time > game.tapUntil) release(game, action, modes)
    } else if (game.active[action] !== want) {
      press(game, action, modes)
      game.tapUntil = game.time + BOT_TAP
    }
  }
}
