import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Matrix4 } from 'three'
import {
  createPipeline,
  disposePipeline,
  forgetFrames,
  getFrame,
  present,
  resizePipeline,
} from './pipeline.js'
import { shownAt, SLOWDOWN } from './timing.js'

// takes over rendering of its canvas. Only draws when a new picture is due, so the FPS meter
// counts real and generated frames together.
// timeRef is shared by both sides of the comparison, the driver moves it forward
function FrameGeneration({
  timeRef,
  poseRef,
  base,
  multiplier,
  speed,
  bakedHud,
  view = 'image',
  driver = false,
  onPicture,
  onTick,
}) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const lastTick = useRef(null)
  const shownSlot = useRef(null)
  const eye = useMemo(() => new Matrix4(), [])

  useEffect(() => {
    resizePipeline(pipeline, size, dpr)
    shownSlot.current = null
  }, [pipeline, size, dpr])

  useEffect(() => {
    forgetFrames(pipeline)
    shownSlot.current = null
  }, [pipeline, base, bakedHud])

  useEffect(() => {
    shownSlot.current = null
  }, [multiplier, speed, view, onPicture])

  useEffect(() => () => disposePipeline(pipeline), [pipeline])

  useFrame(({ scene, camera }) => {
    if (driver) {
      // the time of the screen refresh itself. Measured inside the frame it would jump around
      // and pictures would be skipped or repeated
      const tick = document.timeline.currentTime
      const passed = Math.min(tick - (lastTick.current ?? tick), 100)
      lastTick.current = tick
      if (speed !== 'paused') timeRef.current += speed === 'slow' ? passed / SLOWDOWN : passed
    }
    onTick?.()

    camera.updateMatrixWorld()
    // in slow motion a turn of the camera must not wait for the next frame
    if (speed !== 'normal' && !eye.equals(camera.matrixWorld)) {
      forgetFrames(pipeline)
      shownSlot.current = null
    }
    eye.copy(camera.matrixWorld)

    const { slot, frame, phase } = shownAt(timeRef.current, { base, multiplier })
    if (slot === shownSlot.current) return
    shownSlot.current = slot
    const options = { pose: poseRef.current, frameTime: 1000 / base, bakedHud, view }
    const get = (index) => getFrame(gl, scene, camera, pipeline, index, frame + 1, options)
    const before = get(frame - 1)
    const after = get(frame)
    // the next one reads the camera now, but it's shown only once it's finished
    get(frame + 1)
    present(gl, scene, pipeline, before, after, phase, options)
    onPicture?.(phase === 1)
  }, 1)

  return null
}

export default FrameGeneration
