import { useFrame } from '@react-three/fiber'

// the second canvas has no controls of its own, it just mirrors the main camera
function CameraSync({ controlsRef }) {
  useFrame(({ camera }) => {
    const source = controlsRef.current?.object
    if (!source) return
    camera.position.copy(source.position)
    camera.quaternion.copy(source.quaternion)
  })

  return null
}

export default CameraSync
