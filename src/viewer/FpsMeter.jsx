import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

const UPDATE_EVERY = 0.5

// writes straight to the DOM instead of setState, re-rendering React every frame would itself cost FPS
function FpsMeter({ outputRef }) {
  const frames = useRef(0)
  const lastUpdate = useRef(0)

  useFrame(({ clock }) => {
    frames.current++
    const elapsed = clock.elapsedTime - lastUpdate.current
    if (elapsed < UPDATE_EVERY) return

    const fps = Math.round(frames.current / elapsed)
    const frameTime = ((elapsed * 1000) / frames.current).toFixed(1)
    if (outputRef.current) outputRef.current.textContent = `${fps} FPS · ${frameTime} ms`

    frames.current = 0
    lastUpdate.current = clock.elapsedTime
  })

  return null
}

export default FpsMeter
