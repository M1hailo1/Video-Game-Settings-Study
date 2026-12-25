import { useEffect, useMemo, useRef } from 'react'
import { LENS } from './mission.js'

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
const ACTIONS = { KeyR: 'reload', KeyQ: 'heal', Space: 'fire' }

const hideCursor = (element, hidden) => {
  element.style.cursor = hidden ? 'none' : ''
}

const typing = (event) => event.target.closest?.('input, textarea, select, button')

// WASD + mouse. The first click on the scene takes over
export function useControls(active, element, onTakeOver, onLeave) {
  const heldRef = useRef({
    keys: new Set(),
    pressed: new Set(),
    aim: { x: 0, y: -0.05 },
    steady: 0,
  })

  useEffect(() => {
    const held = heldRef.current
    const point = (event) => {
      const box = element.getBoundingClientRect()
      held.aim = {
        x: ((event.clientX - box.left - box.width / 2) / (box.height / 2)) * LENS,
        y: (-(event.clientY - box.top - box.height / 2) / (box.height / 2)) * LENS,
      }
    }
    if (!active) {
      const takeOver = (event) => {
        point(event)
        onTakeOver()
      }
      element.addEventListener('pointerdown', takeOver)
      return () => element.removeEventListener('pointerdown', takeOver)
    }

    const down = (event) => {
      if (typing(event) || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'Escape') onLeave()
      if (!MOVES[event.code] && !ACTIONS[event.code]) return
      held.keys.add(event.code)
      if (!event.repeat && ACTIONS[event.code]) held.pressed.add(ACTIONS[event.code])
      event.preventDefault()
    }
    const up = (event) => held.keys.delete(event.code)
    const press = (event) => {
      point(event)
      if (event.button === 0) {
        held.keys.add('Space')
        held.pressed.add('fire')
      }
      if (event.button === 2) held.keys.add('Aim')
    }
    const release = (event) => held.keys.delete(event.button === 2 ? 'Aim' : 'Space')
    const noMenu = (event) => event.preventDefault()
    // the key-up is lost if the window loses focus while a key is down
    const blur = () => held.keys.clear()

    hideCursor(element, true)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    window.addEventListener('pointerup', release)
    element.addEventListener('pointermove', point)
    element.addEventListener('pointerdown', press)
    element.addEventListener('contextmenu', noMenu)
    return () => {
      blur()
      hideCursor(element, false)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      window.removeEventListener('pointerup', release)
      element.removeEventListener('pointermove', point)
      element.removeEventListener('pointerdown', press)
      element.removeEventListener('contextmenu', noMenu)
    }
  }, [active, element, onTakeOver, onLeave])

  return useMemo(
    () => ({
      read(dt) {
        const held = heldRef.current
        const input = { x: 0, z: 0, aim: held.aim }
        for (const code of held.keys) {
          if (!MOVES[code]) continue
          const [axis, sign] = MOVES[code]
          input[axis] = Math.max(-1, Math.min(1, input[axis] + sign))
        }
        for (const action of held.pressed) input[action] = true
        held.pressed.clear()
        input.fire ||= held.keys.has('Space')
        // the weapon stays up for a moment after a shot
        held.steady = input.fire || held.keys.has('Aim') ? 1.2 : held.steady - dt
        input.aiming = held.steady > 0
        return input
      },
    }),
    [],
  )
}
