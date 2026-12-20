import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import PostEffect from '../street/PostEffect.jsx'
import { fragmentShader, shiftAt } from './shader.js'

function write(ref, text) {
  if (ref?.current && ref.current.textContent !== text) ref.current.textContent = text
}

function ChromaticAberration({
  strength,
  lens,
  samples,
  enabled,
  spotRef,
  cornerRef,
  centerRef,
  hereRef,
  ...props
}) {
  const values = useMemo(() => ({ strength, lens, samples }), [strength, lens, samples])

  useFrame(({ size, viewport }) => {
    const width = size.width * viewport.dpr
    const height = size.height * viewport.dpr
    const shown = enabled ? strength : 0
    const at = (spot) => `${shiftAt(spot, width, height, shown, lens).toFixed(1)} px`
    write(cornerRef, at([1, 1]))
    write(centerRef, at([0.5, 0.5]))
    write(hereRef, at(spotRef.current))
  })

  return <PostEffect {...props} {...{ fragmentShader, values, enabled, spotRef }} />
}

export default ChromaticAberration
