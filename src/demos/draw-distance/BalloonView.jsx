import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { balloonAt, directionOf, fly, lookAhead } from './lod.js'
import { drawMap } from './map.js'
import { createScene } from './scene.js'
import { getValley } from './valley.js'

const VIEW = 55
const MAX_ZOOM = 8

function useLook(flight, active) {
  const element = useThree((state) => state.events.connected)
  useEffect(() => {
    if (!element || !active) return
    let last = null
    const down = (event) => {
      if (event.button !== 0) return
      last = [event.clientX, event.clientY]
      element.setPointerCapture(event.pointerId)
    }
    const move = (event) => {
      if (!last) return
      const perPixel = (VIEW * Math.PI) / 180 / flight.zoom / element.clientHeight
      flight.yaw -= (event.clientX - last[0]) * perPixel
      flight.pitch += (event.clientY - last[1]) * perPixel
      flight.pitch = Math.max(-1.3, Math.min(1.2, flight.pitch))
      last = [event.clientX, event.clientY]
    }
    const up = () => {
      last = null
    }
    const wheel = (event) => {
      event.preventDefault()
      flight.zoom = Math.max(1, Math.min(MAX_ZOOM, flight.zoom * Math.exp(-event.deltaY * 0.0012)))
    }
    const reset = () => lookAhead(flight)
    const listeners = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: up,
      dblclick: reset,
      wheel,
    }
    const each = (run) => Object.entries(listeners).forEach(run)
    each(([type, listener]) => element.addEventListener(type, listener, { passive: false }))
    return () => each(([type, listener]) => element.removeEventListener(type, listener))
  }, [element, flight, active])
}

// main = the canvas that moves the shared balloon and reports what it drew
function BalloonView({ flight, main = false, speed = 0, settings, mapRef, onNumbers }) {
  const gl = useThree((state) => state.gl)
  const valley = useMemo(() => getValley(), [])
  const world = useMemo(() => createScene(gl, valley), [gl, valley])
  const reportedRef = useRef(0)
  useLook(flight, main)

  useEffect(() => () => world.dispose(), [world])

  useFrame(({ camera, clock }, dt) => {
    if (main) fly(flight, Math.min(dt, 0.1), speed)
    const eye = balloonAt(flight)
    const direction = directionOf(flight)
    camera.position.set(...eye)
    camera.lookAt(...eye.map((value, i) => value + direction[i]))
    camera.fov = VIEW / flight.zoom
    camera.updateProjectionMatrix()
    const numbers = world.update({ eye, camera, time: flight.time, ...settings })

    if (!main || clock.elapsedTime - reportedRef.current < 0.12) return
    reportedRef.current = clock.elapsedTime
    onNumbers({ ...numbers, total: valley.total })
    const halfView = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect)
    if (mapRef.current) {
      drawMap(mapRef.current, valley, { eye, direction, distance: settings.distance, halfView })
    }
  })

  return (
    <>
      <primitive object={world.fog} attach="fog" />
      <primitive object={world.group} />
    </>
  )
}

export default BalloonView
