import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'

const point = new Vector3()

// a page element pinned over a point in the scene, like subtitles above a character.
// Placed by hand every frame: drei's <Html> loses its content when React mounts it twice.
// labelRef gets the element, so the scene can change its text or fade it
function ScreenLabel({ position, className, text = '', labelRef }) {
  const gl = useThree((state) => state.gl)
  const elementRef = useRef(null)

  useEffect(() => {
    const element = document.createElement('div')
    element.className = className
    Object.assign(element.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      pointerEvents: 'none',
      zIndex: '5',
    })
    gl.domElement.parentNode.appendChild(element)
    elementRef.current = element
    if (labelRef) labelRef.current = element
    return () => {
      element.remove()
      if (labelRef) labelRef.current = null
    }
  }, [gl, className, labelRef])

  useEffect(() => {
    if (elementRef.current) elementRef.current.textContent = text
  }, [text])

  useFrame(({ camera, size }) => {
    const element = elementRef.current
    if (!element) return
    point.set(...position).project(camera)
    const x = ((point.x + 1) / 2) * size.width
    const y = ((1 - point.y) / 2) * size.height
    element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
    // behind the camera the projection flips, so hide it there
    element.style.visibility = point.z > 1 ? 'hidden' : 'visible'
  })

  return null
}

export default ScreenLabel
