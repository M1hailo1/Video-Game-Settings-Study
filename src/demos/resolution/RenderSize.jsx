import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

// reads the real size of the drawing buffer, which is what the GPU actually renders
function RenderSize({ outputRef }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)

  useEffect(() => {
    if (!outputRef.current) return
    const { width, height } = gl.domElement
    outputRef.current.textContent = `${width} × ${height}`
  }, [gl, size, dpr, outputRef])

  return null
}

export default RenderSize
