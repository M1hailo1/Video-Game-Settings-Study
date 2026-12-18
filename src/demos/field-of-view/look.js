import { useEffect } from 'react'
import { MathUtils } from 'three'

const MAX_PITCH = 1.2

// drag to look around, double click to face forward again
export function useDragLook(surface, motionRef, fov) {
  useEffect(() => {
    let last = null
    const down = (event) => {
      if (event.button !== 0) return
      last = [event.clientX, event.clientY]
      surface.setPointerCapture(event.pointerId)
    }
    const move = (event) => {
      if (!last) return
      // at this rate the point in the middle of the screen follows the pointer
      const perPixel = (2 * Math.tan(MathUtils.degToRad(fov) / 2)) / surface.clientWidth
      const motion = motionRef.current
      motion.yaw += (event.clientX - last[0]) * perPixel
      motion.pitch = MathUtils.clamp(
        motion.pitch + (event.clientY - last[1]) * perPixel,
        -MAX_PITCH,
        MAX_PITCH,
      )
      last = [event.clientX, event.clientY]
    }
    const up = () => {
      last = null
    }
    const reset = () => {
      motionRef.current.yaw = 0
      motionRef.current.pitch = 0
    }
    const listeners = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: up,
      dblclick: reset,
    }
    for (const [type, listener] of Object.entries(listeners)) {
      surface.addEventListener(type, listener)
    }
    return () => {
      for (const [type, listener] of Object.entries(listeners)) {
        surface.removeEventListener(type, listener)
      }
    }
  }, [surface, motionRef, fov])
}
