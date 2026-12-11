import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { HalfFloatType, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js'
import { TaaPass } from './TaaPass.js'

// takes over rendering of the canvas it's placed in, with the chosen anti-aliasing method
function AntiAliasing({ method, samples }) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)

  const msaaSamples = method === 'msaa' ? Math.min(samples, gl.capabilities.maxSamples) : 0

  const composer = useMemo(() => {
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: msaaSamples })
    const composer = new EffectComposer(gl, target)
    composer.addPass(method === 'taa' ? new TaaPass(scene, camera) : new RenderPass(scene, camera))
    // FXAA and SMAA expect the final sRGB image, so they go after the output pass
    composer.addPass(new OutputPass())
    if (method === 'fxaa') composer.addPass(new FXAAPass())
    if (method === 'smaa') composer.addPass(new SMAAPass())
    return composer
  }, [gl, scene, camera, method, msaaSamples])

  useEffect(() => {
    composer.setPixelRatio(dpr)
    composer.setSize(size.width, size.height)
  }, [composer, size, dpr])

  useEffect(
    () => () => {
      composer.passes.forEach((pass) => pass.dispose())
      composer.dispose()
    },
    [composer],
  )

  useFrame((_, delta) => composer.render(delta), 1)

  return null
}

export default AntiAliasing
