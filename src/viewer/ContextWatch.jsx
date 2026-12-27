import { useThree } from '@react-three/fiber'
import { use, useLayoutEffect } from 'react'
import { ReportLostContext } from './viewerGuardContext.js'

// The graphics driver can take the 3D away at any moment, and React never hears about it
function ContextWatch() {
  const canvas = useThree((state) => state.gl.domElement)
  const reportLost = use(ReportLostContext)

  // R3F also drops the context itself when a demo closes, so stop listening before that
  useLayoutEffect(() => {
    canvas.addEventListener('webglcontextlost', reportLost)
    return () => canvas.removeEventListener('webglcontextlost', reportLost)
  }, [canvas, reportLost])

  return null
}

export default ContextWatch
