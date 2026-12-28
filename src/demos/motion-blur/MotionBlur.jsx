import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { decimals } from '../../i18n/decimals.js'
import { createPipeline, dispose, renderBlur, renderVelocity, resize } from './pipeline.js'

const GAME_FRAME = 1 / 30
// rAF timing wobbles, without some slack a 60 Hz screen would sometimes wait 3 frames
const FRAME_SLACK = 0.004

// takes over rendering of its canvas. Off still goes through the same colour target and output pass,
// otherwise tone mapping would differ between the two compare halves (the sky isn't tone mapped on screen).
// capped skips whole frames, so objects jump further between the frames that do get drawn
function MotionBlur({ enabled, strength, samples, showVelocity, capped, sizeRef, memoryRef }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const { t } = useTranslation()
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const sinceFrame = useRef(0)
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
    if (capped) {
      sinceFrame.current = Math.min(sinceFrame.current + delta, GAME_FRAME)
      if (sinceFrame.current + FRAME_SLACK < GAME_FRAME) return
      sinceFrame.current = 0
    }

    gl.setRenderTarget(pipeline.targets.color)
    gl.render(scene, camera)
    const fresh = !wasEnabled.current
    wasEnabled.current = enabled
    if (enabled) {
      renderVelocity(gl, scene, camera, pipeline, fresh)
      renderBlur(gl, pipeline, { samples, showVelocity })
    }
    pipeline.output.render(gl, null, enabled ? pipeline.targets.blurred : pipeline.targets.color)
  }, 1)

  return null
}

export default MotionBlur
