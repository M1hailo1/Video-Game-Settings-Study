import { useEffect, useMemo, useRef } from 'react'

const MOVES = {
  KeyA: ['x', -1],
  ArrowLeft: ['x', -1],
  KeyD: ['x', 1],
  ArrowRight: ['x', 1],
  KeyW: ['z', -1],
  ArrowUp: ['z', -1],
  KeyS: ['z', 1],
  ArrowDown: ['z', 1],
}
const ACTIONS = { Space: 'attack', ShiftLeft: 'parry', ShiftRight: 'parry' }
const PAD = { attack: [2, 7], parry: [1, 6] }
const DEADZONE = 0.2
// a press a moment too early still counts, otherwise the game feels like it ignores you
const REMEMBER = 0.15

const typing = (event) => event.target.closest?.('input, textarea, select, button')

// WASD or arrows, mouse buttons, or a gamepad. The first click on the scene takes over
export function useControls(active, element, onTakeOver, onLeave) {
  const heldRef = useRef({ keys: new Set(), attack: 0, parry: 0, pad: {} })

  useEffect(() => {
    const held = heldRef.current
    if (!active) {
      const takeOver = () => onTakeOver()
      element.addEventListener('pointerdown', takeOver)
      return () => element.removeEventListener('pointerdown', takeOver)
    }

    const down = (event) => {
      if (typing(event) || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'Escape') onLeave()
      const action = ACTIONS[event.code]
      if (action && !event.repeat) held[action] = REMEMBER
      if (MOVES[event.code]) held.keys.add(event.code)
      if (action || MOVES[event.code]) event.preventDefault()
    }
    const up = (event) => held.keys.delete(event.code)
    const press = (event) => {
      if (event.button === 0) held.attack = REMEMBER
      if (event.button === 2) held.parry = REMEMBER
    }
    const noMenu = (event) => event.preventDefault()
    // the key-up is lost if the window loses focus while a key is down
    const blur = () => held.keys.clear()

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    element.addEventListener('pointerdown', press)
    element.addEventListener('contextmenu', noMenu)
    return () => {
      blur()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      element.removeEventListener('pointerdown', press)
      element.removeEventListener('contextmenu', noMenu)
    }
  }, [active, element, onTakeOver, onLeave])

  return useMemo(
    () => ({
      // busy = the player is in the middle of a move, so the press waits for its turn
      read(dt, busy) {
        const held = heldRef.current
        const input = { x: 0, z: 0, attack: false, parry: false }
        for (const code of held.keys) {
          const [axis, sign] = MOVES[code]
          input[axis] += sign
        }
        const pad = [...(navigator.getGamepads?.() ?? [])].find(Boolean)
        if (pad) {
          const [x, z] = pad.axes
          if (Math.hypot(x, z) > DEADZONE) Object.assign(input, { x, z })
          for (const [action, buttons] of Object.entries(PAD)) {
            const pressed = buttons.some((button) => pad.buttons[button]?.pressed)
            if (pressed && !held.pad[action]) held[action] = REMEMBER
            held.pad[action] = pressed
          }
        }
        for (const action of ['attack', 'parry']) {
          if (held[action] <= 0) continue
          input[action] = true
          held[action] = busy ? held[action] - dt : 0
        }
        return input
      },
    }),
    [],
  )
}
