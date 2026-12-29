import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import { createPipeline, dispose, renderBlur, renderVelocity, resize } from './pipeline.js'

const GAME_FRAME = 1 / 30
// with a history the blur is never shorter than at 60 FPS, at 165 it would hardly be visible
const SHORTEST = 1 / 60
// rAF timing wobbles, without some slack a 60 Hz screen would sometimes wait 3 frames
const FRAME_SLACK = 0.004

// takes over rendering of its canvas. Off still goes through the same colour target and output pass,
// otherwise tone mapping would differ between the two compare halves (the sky isn't tone mapped on screen).
// history lets a scene say where everything was a frame ago, instead of remembering the last one.
// capped skips whole frames, so objects jump further between the frames that do get drawn
function MotionBlur({
  enabled,
  strength,
  samples,
  showVelocity,
  capped,
  history,
  sizeRef,
  memoryRef,
}) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const { t } = useTranslation()
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const sinceFrame = useRef(0)
  const average = useRef(1 / 60)
  const wasEnabled = useRef(false)

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    const megabytes = resize(pipeline, width, height, strength)
    if (sizeRef?.current) sizeRef.current.textContent = enabled ? `${width} × ${height}` : '--'
    if (memoryRef?.current) {
      memoryRef.current.textContent = `${enabled ? decimals(megabytes) : 0} ${t('units.mb')}`
    }
  }, [pipeline, size, dpr, strength, enabled, sizeRef, memoryRef, t])

  useEffect(() => () => dispose(pipeline), [pipeline])

  useFrame(({ scene, camera }, delta) => {
    // single frames wobble, and that would show as flicker while time stands still
    average.current += (delta - average.current) * 0.1
    let interval = Math.max(average.current, SHORTEST)
    let passed = delta
    if (capped) {
      sinceFrame.current = Math.min(sinceFrame.current + delta, GAME_FRAME)
      if (sinceFrame.current + FRAME_SLACK < GAME_FRAME) return
      interval = GAME_FRAME
      passed = GAME_FRAME
      sinceFrame.current = 0
    }

    gl.setRenderTarget(pipeline.targets.color)
    gl.render(scene, camera)
    const fresh = !wasEnabled.current
    wasEnabled.current = enabled
    if (enabled) {
      const length = Math.min(interval, 0.05)
      // how many times longer than the real frame; 0 forgets where the camera was
      const stretch = fresh ? 0 : Math.min(length / Math.max(passed, 0.001), 4)
      const recall = history && (() => history(pipeline, camera, length, stretch))
      renderVelocity(gl, scene, camera, pipeline, fresh, recall)
      renderBlur(gl, pipeline, { samples, showVelocity })
    }
    pipeline.output.render(gl, null, enabled ? pipeline.targets.blurred : pipeline.targets.color)
  }, 1)

  return null
}

export default MotionBlur
