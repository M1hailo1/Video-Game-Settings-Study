import { useFrame } from '@react-three/fiber'
import PostEffect from '../street/PostEffect.jsx'
import { write } from '../street/write.js'
import { fragmentShader } from './shader.js'

function Sharpening({ renderScale, sizeRef, ...props }) {
  useFrame(({ size, viewport }) => {
    const pixels = (value) => Math.round(value * viewport.dpr * renderScale)
    write(sizeRef, `${pixels(size.width)} × ${pixels(size.height)}`)
  })

  return (
    <PostEffect
      {...props}
      renderScale={renderScale}
      fragmentShader={fragmentShader}
      space="display"
    />
  )
}

export default Sharpening
