import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { toCm } from './mouse.js'
import { handOver, moveHand, shoot } from './range.js'

// some browsers report a huge jump right after the pointer is locked
const GLITCH = 1500
// a browser can't ask the mouse for its DPI, so the most common value is assumed
const REAL_DPI = 800

// inputRef.current = { settings, otherSettings, onLock, onFail, onResult }
export function useLockedMouse(range, inputRef) {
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
    const change = () => {
      handOver(range)
      inputRef.current.onLock(locked())
    }
    const move = ({ movementX: x, movementY: y }) => {
      if (!locked() || Math.hypot(x, y) > GLITCH) return
      const { settings, otherSettings } = inputRef.current
      moveHand(range, [toCm(x, REAL_DPI), toCm(y, REAL_DPI)], settings, otherSettings)
    }
    const down = (event) => {
      if (!locked()) {
        if (event.button === 0) lock()
        return
      }
      if (event.button === 2) range.zooming = true
      else if (event.button === 0) {
        const result = shoot(range)
        if (result) inputRef.current.onResult(result)
      }
    }
    const up = ({ button }) => {
      if (locked() && button === 2) range.zooming = false
    }
    const menu = (event) => event.preventDefault()

    inputRef.current.lock = lock
    surface.addEventListener('mousedown', down)
    surface.addEventListener('contextmenu', menu)
    document.addEventListener('mouseup', up)
    document.addEventListener('mousemove', move)
    document.addEventListener('pointerlockchange', change)
    return () => {
      if (locked()) document.exitPointerLock()
      surface.removeEventListener('mousedown', down)
      surface.removeEventListener('contextmenu', menu)
      document.removeEventListener('mouseup', up)
      document.removeEventListener('mousemove', move)
      document.removeEventListener('pointerlockchange', change)
    }
  }, [surface, range, inputRef])
}
