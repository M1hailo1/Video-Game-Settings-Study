export const ARENA = { width: 16, depth: 11 }

// every player wanders around a spot, kept apart so nobody walks through a wall
export const PLAYERS = [
  { team: 'ally', spot: [-5.6, -2.2], size: [0.9, 1], phase: 0, health: 0.8 },
  { team: 'ally', spot: [-0.8, 0.4], size: [0.5, 0.6], phase: 2.1, health: 0.45 },
  { team: 'ally', spot: [5.3, 1.6], size: [0.8, 0.9], phase: 4.4, health: 1 },
  { team: 'enemy', spot: [-5, 2.2], size: [0.9, 0.8], phase: 1.2, health: 0.65 },
  { team: 'enemy', spot: [1.2, 0.5], size: [0.5, 0.6], phase: 3.4, health: 0.9 },
  { team: 'enemy', spot: [5.4, -2.4], size: [0.9, 0.9], phase: 5.3, health: 0.3 },
]

export const ZONES = [
  { kind: 'heal', position: [-1.9, 2.9] },
  { kind: 'danger', position: [1.9, 2.9] },
]

export const LOOT = ['uncommon', 'rare', 'epic', 'legendary'].map((rarity, i) => ({
  rarity,
  stars: i + 1,
  position: [-3 + i * 2, -3.9],
}))

const SHOT_EVERY = 0.7
const SHOT_TIME = 0.09

// both sides of the comparison ask for the same time, so they always match
export function playerAt({ spot, size, phase }, time) {
  const a = time * 0.7 + phase
  const b = time * 0.53 + phase * 1.7
  const x = spot[0] + size[0] * Math.sin(a)
  const z = spot[1] + size[1] * Math.sin(b)
  const vx = size[0] * 0.7 * Math.cos(a)
  const vz = size[1] * 0.53 * Math.cos(b)
  return { x, z, speed: Math.hypot(vx, vz) }
}

export function nearestOpponent(index, spots) {
  let best = -1
  let bestDistance = Infinity
  spots.forEach((spot, i) => {
    if (PLAYERS[i].team === PLAYERS[index].team) return
    const distance = Math.hypot(spot.x - spots[index].x, spot.z - spots[index].z)
    if (distance < bestDistance) {
      best = i
      bestDistance = distance
    }
  })
  return best
}

// who is firing right now, or -1 between shots
export function shooterAt(time) {
  if (time % SHOT_EVERY > SHOT_TIME) return -1
  return (Math.floor(time / SHOT_EVERY) * 5) % PLAYERS.length
}
