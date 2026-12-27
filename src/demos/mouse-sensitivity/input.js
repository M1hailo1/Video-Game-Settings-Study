import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { toCm } from './mouse.js'

// some browsers report a huge jump right after the pointer is locked
const GLITCH = 1500
// a browser can't ask the mouse for its DPI, so the most common value is assumed
const REAL_DPI = 800
const SCROLL_KEYS = ['Space', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']

// inputRef.current = { onLock, onFail, onMove, onButton }, movement is in cm of the hand
export function useLockedMouse(inputRef) {
  // the viewer sends pointer events to the element around the canvas
  const surface = useThree((state) => state.events.connected ?? state.gl.domElement)

  useEffect(() => {
    const locked = () => document.pointerLockElement === surface

    const lock = async () => {
      if (locked()) return
      try {
        try {
          // without the acceleration that Windows adds
          await surface.requestPointerLock({ unadjustedMovement: true })
        } catch (error) {
          if (error.name !== 'NotSupportedError') throw error
          await surface.requestPointerLock()
        }
      } catch {
        inputRef.current.onFail()
      }
    }
    const change = () => inputRef.current.onLock(locked())
    const move = ({ movementX: x, movementY: y }) => {
      if (!locked() || Math.hypot(x, y) > GLITCH) return
      inputRef.current.onMove([toCm(x, REAL_DPI), toCm(y, REAL_DPI)])
    }
    const down = (event) => {
      if (locked()) {
        event.preventDefault()
        inputRef.current.onButton(event.button, true)
      } else if (event.button === 0) lock()
    }
    const up = ({ button }) => {
      if (locked()) inputRef.current.onButton(button, false)
    }
    const menu = (event) => event.preventDefault()
    // the page must not scroll away in the middle of a shot
    const wheel = (event) => {
      if (locked()) event.preventDefault()
    }
    const key = (event) => {
      if (locked() && SCROLL_KEYS.includes(event.code)) event.preventDefault()
    }

    inputRef.current.lock = lock
    surface.addEventListener('mousedown', down)
    surface.addEventListener('contextmenu', menu)
    document.addEventListener('mouseup', up)
    document.addEventListener('mousemove', move)
    document.addEventListener('pointerlockchange', change)
    document.addEventListener('wheel', wheel, { passive: false })
    document.addEventListener('keydown', key)
    return () => {
      if (locked()) document.exitPointerLock()
      surface.removeEventListener('mousedown', down)
      surface.removeEventListener('contextmenu', menu)
      document.removeEventListener('mouseup', up)
      document.removeEventListener('mousemove', move)
      document.removeEventListener('pointerlockchange', change)
      document.removeEventListener('wheel', wheel)
      document.removeEventListener('keydown', key)
    }
  }, [surface, inputRef])
}
