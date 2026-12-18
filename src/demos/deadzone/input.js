import { useEffect, useMemo, useRef } from 'react'

const KEYS = {
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
}
const DRAG_PIXELS = 130
const KEY_SPEED = 3
// a worn real stick must not take over by itself
const TAKE_OVER_TILT = 0.5

const typing = (event) => event.target.closest?.('input, textarea, select, button')

function readGamepad() {
  const pad = [...(navigator.getGamepads?.() ?? [])].find(Boolean)
  return pad ? { x: pad.axes[2] ?? 0, y: -(pad.axes[3] ?? 0) } : null
}

function limit(x, y) {
  const length = Math.max(1, Math.hypot(x, y))
  return { x: x / length, y: y / length }
}

// dragging, keys or a real controller's right stick
export function useStickInput(active, element, onTakeOver, onLeave) {
  const heldRef = useRef({ drag: null, keys: new Set(), thumb: { x: 0, y: 0 } })

  useEffect(() => {
    const held = heldRef.current
    const down = (event) => {
      if (event.button !== 0) return
      element.setPointerCapture(event.pointerId)
      held.drag = { startX: event.clientX, startY: event.clientY, x: 0, y: 0 }
      onTakeOver()
    }
    const move = (event) => {
      if (!held.drag) return
      held.drag.x = (event.clientX - held.drag.startX) / DRAG_PIXELS
      held.drag.y = (held.drag.startY - event.clientY) / DRAG_PIXELS
    }
    const up = () => {
      held.drag = null
    }
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerup', up)
    element.addEventListener('pointercancel', up)
    return () => {
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerup', up)
      element.removeEventListener('pointercancel', up)
    }
  }, [element, onTakeOver])

  useEffect(() => {
    if (!active) return
    const held = heldRef.current
    const down = (event) => {
      if (typing(event)) return
      if (event.code === 'Escape') onLeave()
      if (!KEYS[event.code]) return
      held.keys.add(event.code)
      event.preventDefault()
    }
    const up = (event) => held.keys.delete(event.code)
    const blur = () => held.keys.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      blur()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [active, onLeave])

  return useMemo(
    () => ({
      wantsControl() {
        const pad = readGamepad()
        return Boolean(pad) && Math.hypot(pad.x, pad.y) > TAKE_OVER_TILT
      },
      // real = the values come straight from a controller, with its own wear
      read(dt) {
        const held = heldRef.current
        if (held.drag) return { ...limit(held.drag.x, held.drag.y), touching: true }

        if (held.keys.size > 0) {
          let goalX = 0
          let goalY = 0
          for (const code of held.keys) {
            goalX += KEYS[code][0]
            goalY += KEYS[code][1]
          }
          const goal = limit(goalX, goalY)
          const step = KEY_SPEED * dt
          for (const axis of ['x', 'y']) {
            const gap = goal[axis] - held.thumb[axis]
            held.thumb[axis] += Math.max(-step, Math.min(step, gap))
          }
          return { ...held.thumb, touching: true }
        }
        held.thumb = { x: 0, y: 0 }

        const pad = readGamepad()
        if (pad) return { ...limit(pad.x, pad.y), touching: false, real: true }
        return { x: 0, y: 0, touching: false }
      },
    }),
    [],
  )
}
