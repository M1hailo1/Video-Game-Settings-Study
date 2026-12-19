import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { createPipeline } from './pipeline.js'

// draws the whole picture itself, so the canvas around it stays empty.
// follower = the "off" side of the comparison, which copies the time from the main one
function RayTracing({ options, moving, timeRef, onCount, follower = false }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipelineRef = useRef(null)

  useEffect(() => {
    const pipeline = createPipeline(gl)
    pipelineRef.current = pipeline
    return () => {
      pipelineRef.current = null
      pipeline.dispose()
    }
  }, [gl])

  useEffect(() => {
    pipelineRef.current.setSize(size.width * dpr, size.height * dpr)
  }, [gl, size, dpr])

  useFrame(({ camera }, delta) => {
    if (!follower && moving) timeRef.current += Math.min(delta, 0.1)
    camera.updateMatrixWorld()
    pipelineRef.current?.render(camera, options, timeRef.current, onCount)
  }, 1)

  return null
}

export default RayTracing
