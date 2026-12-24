import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { slowFrame } from './memory.js'
import { isInView } from './places.js'

const REACH = 6.6
const LAP = 22

// moves the camera along the bench, and draws the frames itself so it can freeze like a full card does
function StreamingView({ streamer, spot, pressure, streaming, onStatus }) {
  const lap = useRef(0)
  const waiting = useRef(0)
  const lastFrame = useRef(0)
  const track = useRef(0)
  const controls = useThree((state) => state.controls)

  useEffect(() => {
    streamer.reset()
  }, [streamer, pressure, streaming])

  useFrame(({ gl, scene, camera }, delta) => {
    const step = Math.min(delta, 0.1)
    lastFrame.current += delta
    if (waiting.current > 0) {
      waiting.current -= delta
      return
    }
    if (!streaming && lastFrame.current < slowFrame(pressure)) return
    lastFrame.current = 0

    if (controls) {
      let goal = track.current
      if (spot === 'moving') {
        lap.current += step
        goal = Math.sin((lap.current / LAP) * Math.PI * 2) * REACH
      } else {
        lap.current = (Math.asin(track.current / REACH) / (Math.PI * 2)) * LAP
        goal = { left: -REACH, middle: 0, right: REACH }[spot]
      }
      const move = (goal - track.current) * (1 - Math.exp(-step * 3))
      track.current += move
      // "Reset view" returns to this part of the bench
      for (const point of [
        camera.position,
        controls.target,
        controls.position0,
        controls.target0,
      ]) {
        point.x += move
      }
      camera.updateMatrixWorld()
    }

    const { freeze, loading } = streamer.step(step, (id) => isInView(id, camera), {
      pressure,
      streaming,
    })
    onStatus({ freeze, loading })
    // the old picture stays on the screen until the new texture has arrived
    if (freeze > 0) waiting.current = freeze
    else gl.render(scene, camera)
  }, 1)

  return null
}

export default StreamingView
