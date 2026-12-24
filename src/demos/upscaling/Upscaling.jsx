import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Vector2, Vector3 } from 'three'
import { decimals } from '../../i18n/decimals.js'
import { LOUPE_BOX, LOUPE_GAP, LOUPE_PIXELS } from '../street/loupe.js'
import { write } from '../street/write.js'
import {
  createPipeline,
  disposePipeline,
  renderFrame,
  resizePipeline,
  restart,
} from './pipeline.js'

const VIEWS = ['image', 'drawn', 'motion']
const WRITE_EVERY = 0.25 // seconds

// first magnified pixel, kept inside the image
function loupeCorner(spot, max) {
  return Math.min(Math.max(Math.floor(spot * max - LOUPE_PIXELS / 2), 0), max - LOUPE_PIXELS)
}

// takes over rendering of its canvas: draws the scene at `scale` of the screen's size and
// rebuilds the rest with the chosen method.
// statsRefs get the sizes and GPU times, home is the magnified point while the mouse is elsewhere
function Upscaling({
  method,
  scale,
  sharpness = 0,
  view = 'image',
  demanding = false,
  loupe,
  home,
  statsRefs,
}) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const surface = useThree((state) => state.events.connected)
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const spot = useRef(null)
  const writtenAt = useRef(0)

  useEffect(() => {
    resizePipeline(pipeline, Math.round(size.width * dpr), Math.round(size.height * dpr), scale)
  }, [pipeline, size, dpr, scale])

  useEffect(() => restart(pipeline), [pipeline, method, sharpness, demanding])

  useEffect(() => () => disposePipeline(pipeline), [pipeline])

  useEffect(() => {
    if (!loupe || !surface) return
    const move = (event) => {
      const box = surface.getBoundingClientRect()
      spot.current = [
        (event.clientX - box.left) / box.width,
        1 - (event.clientY - box.top) / box.height,
      ]
    }
    const leave = () => {
      spot.current = null
    }
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerleave', leave)
    return () => {
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', leave)
    }
  }, [surface, loupe])

  useFrame(({ scene, camera, clock }) => {
    const { inputSize, outputSize, timer } = pipeline
    let magnifier = null
    if (loupe) {
      let [x, y] = spot.current ?? []
      if (!spot.current) {
        const point = new Vector3(...home).project(camera)
        x = (point.x + 1) / 2
        y = (point.y + 1) / 2
      }
      const ratio = outputSize.x / size.width
      magnifier = {
        corner: new Vector2(loupeCorner(x, outputSize.x), loupeCorner(y, outputSize.y)),
        box: LOUPE_BOX * ratio,
        gap: LOUPE_GAP * ratio,
        pixels: LOUPE_PIXELS,
      }
    }
    renderFrame(gl, scene, camera, pipeline, {
      method,
      sharpness,
      view: VIEWS.indexOf(view),
      demanding,
      loupe: magnifier,
    })

    if (statsRefs && clock.elapsedTime - writtenAt.current > WRITE_EVERY) {
      writtenAt.current = clock.elapsedTime
      const time = (...names) => {
        // a card with little to do slows itself down, so its times would say nothing
        const values = demanding ? names.map(timer.value).filter((value) => value !== null) : []
        return values.length
          ? `${decimals(
              values.reduce((a, b) => a + b),
              2,
            )} ms`
          : '–'
      }
      write(statsRefs.drawn, `${inputSize.x} × ${inputSize.y}`)
      write(statsRefs.shown, `${outputSize.x} × ${outputSize.y}`)
      write(statsRefs.sceneTime, time('scene'))
      write(statsRefs.upscaleTime, time('upscaling', 'sharpening'))
    }
  }, 1)

  return null
}

export default Upscaling
