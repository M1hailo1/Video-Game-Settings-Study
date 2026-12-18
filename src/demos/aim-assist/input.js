import { useEffect, useMemo, useRef } from 'react'

const KEYS = {
  KeyA: ['x', -1],
  ArrowLeft: ['x', -1],
  KeyD: ['x', 1],
  ArrowRight: ['x', 1],
  KeyW: ['y', 1],
  ArrowUp: ['y', 1],
  KeyS: ['y', -1],
  ArrowDown: ['y', -1],
}
// keys push the pretend stick over time instead of jumping to full tilt, so a tap is a small nudge
const PUSH_SPEED = 4
const DEADZONE = 0.15

const typing = (event) => event.target.closest?.('input, textarea, select, button')

function readGamepad() {
  const pad = [...(navigator.getGamepads?.() ?? [])].find(Boolean)
  if (!pad) return null
  const x = pad.axes[2] ?? 0
  const y = -(pad.axes[3] ?? 0)
  const length = Math.hypot(x, y)
  // a radial dead zone, rescaled so the stick still starts from zero just past it
  const scale = length < DEADZONE ? 0 : (length - DEADZONE) / (1 - DEADZONE) / length
  return {
    x: x * scale,
    y: y * scale,
    ads: (pad.buttons[6]?.value ?? 0) > 0.3,
    fire: (pad.buttons[7]?.value ?? 0) > 0.3,
  }
}

// keyboard, mouse buttons or a gamepad's right stick, read once a frame like a controller
export function useManualInput(active, element, onTakeOver, onLeave) {
  const heldRef = useRef({ keys: new Set(), fire: false, ads: false, stick: { x: 0, y: 0 } })

  useEffect(() => {
    const held = heldRef.current
    if (!active) {
      const takeOver = () => onTakeOver()
      element.addEventListener('pointerdown', takeOver)
      return () => element.removeEventListener('pointerdown', takeOver)
    }

    const down = (event) => {
      if (typing(event)) return
      if (event.code === 'Escape') onLeave()
      if (event.code === 'Space') held.fire = true
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') held.ads = true
      if (KEYS[event.code] || event.code === 'Space') {
        held.keys.add(event.code)
        event.preventDefault()
      }
    }
    const up = (event) => {
      held.keys.delete(event.code)
      if (event.code === 'Space') held.fire = false
      if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') held.ads = false
    }
    const press = (event) => {
      if (event.button === 0) held.fire = true
      if (event.button === 2) held.ads = true
    }
    const release = (event) => {
      if (event.button === 0) held.fire = false
      if (event.button === 2) held.ads = false
    }
    const noMenu = (event) => event.preventDefault()
    // letting go of everything when the page loses focus, or keys would stay held
    const blur = () => {
      held.keys.clear()
      held.fire = false
      held.ads = false
    }

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    element.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', release)
    element.addEventListener('contextmenu', noMenu)
    return () => {
      blur()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
      element.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      element.removeEventListener('contextmenu', noMenu)
    }
  }, [active, element, onTakeOver, onLeave])

  return useMemo(
    () => ({
      read(dt) {
        const held = heldRef.current
        const pad = readGamepad()
        if (pad && (pad.x || pad.y || pad.ads || pad.fire)) return pad

        const goal = { x: 0, y: 0 }
        for (const code of held.keys) {
          const [axis, sign] = KEYS[code] ?? []
          if (axis) goal[axis] += sign
        }
        const step = PUSH_SPEED * dt
        for (const axis of ['x', 'y']) {
          const target = Math.max(-1, Math.min(1, goal[axis]))
          // letting go snaps back to the centre, like a real stick
          if (target === 0) held.stick[axis] = 0
          else held.stick[axis] += Math.max(-step, Math.min(step, target - held.stick[axis]))
        }
        return { x: held.stick.x, y: held.stick.y, ads: held.ads, fire: held.fire }
      },
    }),
    [],
  )
}
