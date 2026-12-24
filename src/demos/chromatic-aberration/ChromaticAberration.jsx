import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { decimals } from '../../i18n/decimals.js'
import PostEffect from '../street/PostEffect.jsx'
import { write } from '../street/write.js'
import { fragmentShader, shiftAt } from './shader.js'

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
    const at = (spot) => `${decimals(shiftAt(spot, width, height, shown, lens))} px`
    write(cornerRef, at([1, 1]))
    write(centerRef, at([0.5, 0.5]))
    write(hereRef, at(spotRef.current))
  })

  return <PostEffect {...props} {...{ fragmentShader, values, enabled, spotRef }} />
}

export default ChromaticAberration
