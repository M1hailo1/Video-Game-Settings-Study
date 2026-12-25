import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { createPipeline } from './pipeline.js'

// draws the whole picture itself, so the canvas around it stays empty
function GlobalIllumination({ labels, ...settings }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipelineRef = useRef(null)

  useEffect(() => {
    const pipeline = createPipeline(gl, labels)
    pipelineRef.current = pipeline
    return () => {
      pipelineRef.current = null
      pipeline.dispose()
    }
  }, [gl, labels])

  useEffect(() => {
    pipelineRef.current.setSize(size.width * dpr, size.height * dpr)
  }, [gl, labels, size, dpr])

  useFrame(({ camera }) => {
    camera.updateMatrixWorld()
    pipelineRef.current?.render(camera, settings)
  }, 1)

  return null
}

export default GlobalIllumination
