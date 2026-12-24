import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { decimals } from '../i18n/decimals.js'

const UPDATE_EVERY = 0.5

// writes straight to the DOM instead of setState, re-rendering React every frame would itself cost FPS
function FpsMeter({ outputRef }) {
  const gl = useThree((state) => state.gl)
  const frames = useRef(0)
  const lastUpdate = useRef(0)
  const lastDrawn = useRef(-1)

  useFrame(({ clock }) => {
    // only count ticks that drew something, so a demo that skips frames (a 30 FPS cap) shows its real rate
    const drawn = gl.info.render.frame
    if (drawn !== lastDrawn.current) frames.current++
    lastDrawn.current = drawn

    const elapsed = clock.elapsedTime - lastUpdate.current
    if (elapsed < UPDATE_EVERY) return

    const fps = Math.round(frames.current / elapsed)
    const frameTime = frames.current ? decimals((elapsed * 1000) / frames.current) : '–'
    if (outputRef.current) outputRef.current.textContent = `${fps} FPS · ${frameTime} ms`

    frames.current = 0
    lastUpdate.current = clock.elapsedTime
  })

  return null
}

export default FpsMeter
