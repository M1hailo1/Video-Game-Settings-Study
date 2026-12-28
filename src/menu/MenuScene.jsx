import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { PRESETS } from '../playground/profile.js'
import PlaygroundScene from '../playground/PlaygroundScene.jsx'
import ContextWatch from '../viewer/ContextWatch.jsx'
import { menuFlight, pointAt } from './menuFlight.js'

const CAMERA = { near: 0.1, far: 900 }
const START = 20 // the pictures shown while the scene loads were taken at this moment
const SIXTY = 1

// the scene is only a background here, so a slower computer gets a simpler one, and then a still one
const QUALITIES = [
  { ...PRESETS.medium, 'frame-rate-limit': SIXTY, reflections: 3, bloom: 2, 'lens-flare': 0 },
  { ...PRESETS.low, 'frame-rate-limit': SIXTY },
]
const TOO_SLOW = 28 // FPS
const WARM_UP = 1500 // ms, compiling the shaders would count as slow
const WATCH = 3000

function Watch({ clockRef, daytime, onReady, onSlow }) {
  const invalidate = useThree((state) => state.invalidate)
  const seen = useRef({ frames: 0, time: START, from: 0 })

  // a still scene draws only when asked
  useEffect(() => invalidate(), [invalidate, daytime])

  useEffect(() => {
    const restart = () => (seen.current.from = 0)
    document.addEventListener('visibilitychange', restart)
    return () => document.removeEventListener('visibilitychange', restart)
  }, [])

  useFrame(() => {
    const watch = seen.current
    const { time } = clockRef.current
    if (time === watch.time) return
    watch.time = time
    const now = performance.now()
    if (!watch.from) {
      watch.from = now + WARM_UP
      watch.frames = 0
    }
    if (now >= watch.from) watch.frames++
    if (now < watch.from + WATCH) return
    if ((watch.frames * 1000) / (now - watch.from) < TOO_SLOW) onSlow()
    watch.from = 0
  }, 2)

  const drawn = useRef(0)
  useFrame(() => {
    if (++drawn.current === 3) onReady()
  }, 3)

  return null
}

function MenuScene({ daytime, onReady }) {
  const clockRef = useRef({ time: START, focus: 20 })
  const [quality, setQuality] = useState(0)
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ready, setReady] = useState(false)
  const still = quality >= QUALITIES.length || (calm && ready)

  useEffect(() => {
    if (still || calm) return
    const onMove = ({ clientX, clientY }) =>
      pointAt((clientX / window.innerWidth) * 2 - 1, (clientY / window.innerHeight) * 2 - 1)
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('pointermove', onMove)
      pointAt(0, 0)
    }
  }, [still, calm])

  return (
    <Canvas
      camera={CAMERA}
      dpr={[1, 1.5]}
      shadows="percentage"
      frameloop={still ? 'demand' : 'always'}
    >
      <PlaygroundScene
        profile={QUALITIES[Math.min(quality, QUALITIES.length - 1)]}
        fov={0}
        daytime={daytime}
        clockRef={clockRef}
        driver
        paused={calm}
        flying
        flight={menuFlight}
      />
      <Watch
        clockRef={clockRef}
        daytime={daytime}
        onReady={() => {
          setReady(true)
          onReady()
        }}
        onSlow={() => setQuality((current) => current + 1)}
      />
      <ContextWatch />
    </Canvas>
  )
}

export default MenuScene
