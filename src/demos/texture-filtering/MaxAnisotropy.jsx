import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

// GPUs cap anisotropy (usually at 16x), so the panel can say when a level has no effect
function MaxAnisotropy({ onChange }) {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    onChange(gl.capabilities.getMaxAnisotropy())
  }, [gl, onChange])

  return null
}

export default MaxAnisotropy
