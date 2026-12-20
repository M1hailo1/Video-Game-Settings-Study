import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { Vector3 } from 'three'
import { LINES, LOOP, SOURCES, lineAt } from './script.js'

const MEASURE_EVERY = 0.4 // seconds
const point = new Vector3()

const linear = (byte) => {
  const c = byte / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

// how bright the scene is behind the subtitles, taking its brightest tenth:
// that's where white letters disappear first
function brightnessBehind(gl, box) {
  const context = gl.getContext()
  const canvas = gl.domElement
  const scale = canvas.width / canvas.clientWidth
  const stage = canvas.getBoundingClientRect()
  const width = Math.round(box.width * scale)
  const height = Math.round(box.height * scale)
  if (!width || !height) return null
  const pixels = new Uint8Array(width * height * 4)
  context.readPixels(
    Math.round((box.left - stage.left) * scale),
    Math.round((stage.bottom - box.bottom) * scale),
    width,
    height,
    context.RGBA,
    context.UNSIGNED_BYTE,
    pixels,
  )
  const values = []
  for (let i = 0; i < pixels.length; i += 4 * 37) {
    values.push(
      0.2126 * linear(pixels[i]) + 0.7152 * linear(pixels[i + 1]) + 0.0722 * linear(pixels[i + 2]),
    )
  }
  values.sort((a, b) => b - a)
  const brightest = values.slice(0, Math.ceil(values.length / 10))
  return brightest.reduce((sum, value) => sum + value, 0) / brightest.length
}

// moves the story along, turns the arrow toward the sound and measures the background.
// It renders the canvas itself, because pixels can only be read right after drawing
function SubtitleTracker({ timeRef, textRef, arrowRef, onLine, onBrightness }) {
  const shown = useRef(-1)
  const measuredAt = useRef(0)

  useFrame(({ gl, scene, camera, clock }, delta) => {
    timeRef.current = (timeRef.current + Math.min(delta, 0.1)) % LOOP
    const line = lineAt(timeRef.current)
    if (line !== shown.current) {
      shown.current = line
      onLine(line)
    }

    const arrow = arrowRef.current
    if (arrow && line >= 0) {
      point.set(...SOURCES[LINES[line].from].position)
      camera.worldToLocal(point)
      const angle = Math.atan2(point.x, -point.z)
      const halfView = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect)
      arrow.style.transform = `rotate(${angle}rad)`
      // no need to point at someone who's on the screen
      arrow.style.display = Math.abs(angle) > halfView ? '' : 'none'
    }

    gl.render(scene, camera)

    if (textRef.current && clock.elapsedTime - measuredAt.current > MEASURE_EVERY) {
      measuredAt.current = clock.elapsedTime
      const brightness = brightnessBehind(gl, textRef.current.getBoundingClientRect())
      if (brightness !== null) onBrightness(brightness)
    }
  }, 1)

  return null
}

export default SubtitleTracker
