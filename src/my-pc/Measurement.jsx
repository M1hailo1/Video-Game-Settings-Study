import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import PlaygroundScene from '../playground/PlaygroundScene.jsx'
import { CAMERA, TARGET } from '../playground/view.js'
import ContextWatch from '../viewer/ContextWatch.jsx'
import { SCREENS, WANTED } from './advice.js'
import { findProfile } from './findProfile.js'

// draws the scene at the size of the chosen screen, no matter how small it is on the page
function Measurement({ screen, type, game, goal, onProgress, onDone }) {
  const wanted = WANTED[type]
  const [trial, setTrial] = useState(null)
  const clockRef = useRef({ time: 20, focus: 14 })
  const timerRef = useRef(null)
  const callbacks = useRef({ onProgress, onDone })

  useEffect(() => {
    let stopped = false
    async function run() {
      while (!timerRef.current) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
        if (stopped) return
      }
      const found = await findProfile(
        { wanted, goal, screen, game },
        {
          timer: timerRef.current,
          show: setTrial,
          report: callbacks.current.onProgress,
          stopped: () => stopped,
        },
      )
      if (!stopped) callbacks.current.onDone(found)
    }
    run()
    return () => {
      stopped = true
    }
  }, [wanted, goal, screen, game])

  return (
    <Canvas
      camera={CAMERA}
      dpr={1}
      shadows="percentage"
      onCreated={({ camera }) => camera.lookAt(...TARGET)}
    >
      <PlaygroundScene
        profile={trial ?? wanted}
        fov={wanted['field-of-view']}
        daytime="sunset"
        clockRef={clockRef}
        pixels={SCREENS[screen]}
        driver
        paused
        timerRef={timerRef}
      />
      <ContextWatch />
    </Canvas>
  )
}

export default Measurement
