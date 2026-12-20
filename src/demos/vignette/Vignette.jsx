import { useFrame } from '@react-three/fiber'
import PostEffect from '../street/PostEffect.jsx'
import { write } from '../street/write.js'
import { amountAt, fragmentShader } from './shader.js'

function Vignette({ values, enabled, spotRef, cornerRef, sideRef, hereRef, ...props }) {
  useFrame(({ size }) => {
    const at = (spot) => {
      const amount = enabled ? amountAt(spot, size.width, size.height, values) : 0
      return `${Math.round(100 * (1 - amount))}%`
    }
    write(cornerRef, at([1, 1]))
    write(sideRef, at([1, 0.5]))
    write(hereRef, at(spotRef.current))
  })

  return <PostEffect {...props} {...{ fragmentShader, values, enabled, spotRef }} />
}

export default Vignette
