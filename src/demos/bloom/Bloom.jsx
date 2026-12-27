import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { AdditiveBlending, HalfFloatType, NoBlending, Vector2, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { decimals } from '../../i18n/decimals.js'

const LEVELS = 5
const BYTES_PER_TEXEL = 8 // half float RGBA

// sizes of UnrealBloomPass's own targets: one bright pass, then two per blur level
function bloomTargets(width, height) {
  let w = Math.round(width / 2)
  let h = Math.round(height / 2)
  const first = [w, h]
  let texels = w * h
  for (let i = 0; i < LEVELS; i++) {
    texels += 2 * w * h
    w = Math.round(w / 2)
    h = Math.round(h / 2)
  }
  return { first, megabytes: (texels * BYTES_PER_TEXEL) / 1024 ** 2 }
}

function configure(bloom, { intensity, threshold, radius, glowOnly }) {
  bloom.strength = intensity
  bloom.threshold = threshold
  bloom.radius = radius
  // replacing the image instead of adding to it leaves only the glow
  bloom.blendMaterial.blending = glowOnly ? NoBlending : AdditiveBlending
  bloom.blendMaterial.needsUpdate = true
}

// takes over rendering of the canvas it's placed in; intensity 0 skips the bloom pass entirely
function Bloom({ intensity, threshold, radius, glowOnly = false, sizeRef, memoryRef }) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const { t } = useTranslation()
  const enabled = intensity > 0

  const { composer, bloom } = useMemo(() => {
    const samples = Math.min(4, gl.capabilities.maxSamples)
    const target = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples })
    const composer = new EffectComposer(gl, target)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = enabled ? new UnrealBloomPass(new Vector2(1, 1), 0, 0, 0) : null
    if (bloom) composer.addPass(bloom)
    composer.addPass(new OutputPass())
    return { composer, bloom }
  }, [gl, scene, camera, enabled])

  useEffect(() => {
    if (bloom) configure(bloom, { intensity, threshold, radius, glowOnly })
  }, [bloom, intensity, threshold, radius, glowOnly])

  useEffect(() => {
    composer.setPixelRatio(dpr)
    composer.setSize(size.width, size.height)
  }, [composer, size, dpr])

  useEffect(() => {
    if (!sizeRef?.current || !memoryRef?.current) return
    if (!bloom) {
      sizeRef.current.textContent = '--'
      memoryRef.current.textContent = `0 ${t('units.mb')}`
      return
    }
    const { first, megabytes } = bloomTargets(size.width * dpr, size.height * dpr)
    sizeRef.current.textContent = `${first[0]} × ${first[1]}`
    memoryRef.current.textContent = `${decimals(megabytes)} ${t('units.mb')}`
  }, [bloom, size, dpr, sizeRef, memoryRef, t])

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

export default Bloom
