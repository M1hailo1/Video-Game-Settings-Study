import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { DepthTexture, HalfFloatType, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { blurShader, brightShader, ghostShader, mixShader, streakShader } from './shaders.js'
import { createSprites, disposeSprites, updateSprites } from './sprites.js'

const STREAK_STEPS = [1, 4, 16, 40]

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

function quad(fragmentShader) {
  return new FullScreenQuad(
    new ShaderMaterial({ vertexShader, fragmentShader, depthTest: false, depthWrite: false }),
  )
}

function createPipeline(gl) {
  const color = { type: HalfFloatType, depthBuffer: false }
  const scene = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: Math.min(4, gl.capabilities.maxSamples),
    depthTexture: new DepthTexture(1, 1),
  })
  const output = new OutputPass()
  output.renderToScreen = true
  return {
    full: {
      scene,
      flare: new WebGLRenderTarget(1, 1, color),
      mixed: new WebGLRenderTarget(1, 1, color),
    },
    quarter: [0, 1].map(() => new WebGLRenderTarget(1, 1, color)),
    quads: {
      bright: quad(brightShader),
      ghosts: quad(ghostShader),
      blur: quad(blurShader),
      streak: quad(streakShader),
      mix: quad(mixShader),
    },
    sprites: createSprites(scene.depthTexture),
    output,
  }
}

function draw(gl, fsQuad, target, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) {
    uniforms[name] ??= { value }
    uniforms[name].value = value
  }
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

// returns the texture with the finished flare
function drawFromImage(gl, { full, quarter, quads }, style) {
  const { width, height } = quarter[0]
  let [from, to] = quarter
  const pass = (fsQuad, values) => {
    draw(gl, fsQuad, to, { image: from.texture, ...values })
    ;[from, to] = [to, from]
  }
  pass(quads.bright, {
    image: full.scene.texture,
    texel: new Vector2(1 / full.scene.width, 1 / full.scene.height),
  })
  if (style === 'classic') {
    pass(quads.ghosts, {})
    pass(quads.blur, { direction: new Vector2(1 / width, 0) })
    pass(quads.blur, { direction: new Vector2(0, 1 / height) })
  } else {
    STREAK_STEPS.forEach((step, i) => {
      pass(quads.streak, { reach: step, texel: new Vector2(1 / width, 1 / height), first: i === 0 })
    })
  }
  return from.texture
}

// takes over rendering of its canvas. method: off, sprites or image
function LensFlare({ method, style, strength, moving, onlyFlare = false }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    Object.values(pipeline.full).forEach((target) => target.setSize(width, height))
    pipeline.quarter.forEach((target) =>
      target.setSize(Math.ceil(width / 4), Math.ceil(height / 4)),
    )
  }, [pipeline, size, dpr])

  useEffect(
    () => () => {
      pipeline.full.scene.depthTexture.dispose()
      for (const target of [...Object.values(pipeline.full), ...pipeline.quarter]) target.dispose()
      for (const fsQuad of Object.values(pipeline.quads)) {
        fsQuad.material.dispose()
        fsQuad.dispose()
      }
      disposeSprites(pipeline.sprites)
      pipeline.output.dispose()
    },
    [pipeline],
  )

  useFrame(({ scene, camera }) => {
    const { full, quads, sprites, output } = pipeline
    gl.setRenderTarget(full.scene)
    gl.render(scene, camera)
    if (method === 'off') {
      output.render(gl, null, full.scene)
      return
    }

    let flare = full.flare.texture
    if (method === 'sprites') {
      updateSprites(sprites, camera, { style, strength, moving })
      gl.setRenderTarget(full.flare)
      gl.render(sprites.scene, sprites.camera)
    } else {
      flare = drawFromImage(gl, pipeline, style)
    }
    draw(gl, quads.mix, full.mixed, {
      image: full.scene.texture,
      flare,
      strength: method === 'sprites' ? 1 : strength,
      onlyFlare,
    })
    output.render(gl, null, full.mixed)
  }, 1)

  return null
}

export default LensFlare
