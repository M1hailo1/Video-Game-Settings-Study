import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  DepthTexture,
  HalfFloatType,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  WebGLRenderTarget,
} from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import {
  bokehMixShader,
  bokehShader,
  cocShader,
  downsampleShader,
  focusMapShader,
  gaussianShader,
  mixShader,
} from './shaders.js'
import { decimals } from '../../i18n/decimals.js'

// f² / sensor height of the virtual lens, in metres. About 2.5x a real 35 mm camera,
// otherwise the blur would barely show at the distances of a scene you orbit around
const LENS = 0.4
const MAX_RADIUS = 24 // css pixels
const GAUSSIAN_FULL_BLUR = 8 // css pixels of circle of confusion where the blurred copy fully takes over
const FOCUS_SPEED = 5

function quad(shader) {
  return new FullScreenQuad(
    new ShaderMaterial({ ...shader, uniforms: UniformsUtils.clone(shader.uniforms) }),
  )
}

function createPipeline(gl) {
  const half = { type: HalfFloatType, depthBuffer: false }
  const output = new OutputPass()
  output.renderToScreen = true
  return {
    targets: {
      color: new WebGLRenderTarget(1, 1, {
        type: HalfFloatType,
        samples: Math.min(4, gl.capabilities.maxSamples),
        depthTexture: new DepthTexture(1, 1),
      }),
      coc: new WebGLRenderTarget(1, 1, half),
      halfA: new WebGLRenderTarget(1, 1, half),
      halfB: new WebGLRenderTarget(1, 1, half),
      result: new WebGLRenderTarget(1, 1, half),
    },
    quads: {
      coc: quad(cocShader),
      gaussian: quad(gaussianShader),
      mix: quad(mixShader),
      downsample: quad(downsampleShader),
      bokeh: quad(bokehShader),
      bokehMix: quad(bokehMixShader),
      focusMap: quad(focusMapShader),
    },
    output,
  }
}

function dispose({ targets, quads, output }) {
  Object.values(targets).forEach((target) => {
    target.depthTexture?.dispose()
    target.dispose()
  })
  Object.values(quads).forEach((fsQuad) => {
    fsQuad.material.dispose()
    fsQuad.dispose()
  })
  output.dispose()
}

function draw(gl, fsQuad, target, uniforms) {
  Object.assign(fsQuad.material.uniforms, uniforms)
  gl.setRenderTarget(target)
  fsQuad.render(gl)
}

function u(value) {
  return { value }
}

function renderGaussian(gl, { targets, quads }) {
  const { halfA, halfB } = targets
  const step = (x, y) => u(new Vector2(x, y))
  // the first pass also halves the resolution; the second round spreads twice as far
  draw(gl, quads.gaussian, halfA, {
    tInput: u(targets.coc.texture),
    step: step(2 / targets.coc.width, 0),
  })
  draw(gl, quads.gaussian, halfB, { tInput: u(halfA.texture), step: step(0, 1 / halfA.height) })
  draw(gl, quads.gaussian, halfA, { tInput: u(halfB.texture), step: step(2 / halfB.width, 0) })
  draw(gl, quads.gaussian, halfB, { tInput: u(halfA.texture), step: step(0, 2 / halfA.height) })
}

// takes over rendering of its canvas; Off still uses the same targets so both compare halves
// get identical tone mapping. mode: off, gaussian, circle or hexagon
function DepthOfField({ mode, aperture, focus, focusMap = false, focusTextRef, blurTextRef }) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const pipeline = useMemo(() => createPipeline(gl), [gl])
  const currentFocus = useRef(focus)
  const shownText = useRef('')

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    const { targets } = pipeline
    targets.color.setSize(width, height)
    targets.coc.setSize(width, height)
    targets.result.setSize(width, height)
    targets.halfA.setSize(Math.ceil(width / 2), Math.ceil(height / 2))
    targets.halfB.setSize(Math.ceil(width / 2), Math.ceil(height / 2))
  }, [pipeline, size, dpr])

  useEffect(() => () => dispose(pipeline), [pipeline])

  useFrame(({ scene, camera }, delta) => {
    const { targets, quads, output } = pipeline
    currentFocus.current += (focus - currentFocus.current) * (1 - Math.exp(-delta * FOCUS_SPEED))
    const cocScale = (LENS / aperture) * size.height

    // only touch the DOM when the text changes
    const background = mode === 'off' ? 0 : Math.min(cocScale / currentFocus.current, MAX_RADIUS)
    const text = [`${decimals(currentFocus.current)} m`, `${background.toFixed(0)} px`]
    if (text.join() !== shownText.current) {
      shownText.current = text.join()
      if (focusTextRef?.current) focusTextRef.current.textContent = text[0]
      if (blurTextRef?.current) blurTextRef.current.textContent = text[1]
    }

    gl.setRenderTarget(targets.color)
    gl.render(scene, camera)
    if (mode === 'off') {
      output.render(gl, null, targets.color)
      return
    }

    const maxCoc = MAX_RADIUS * dpr
    draw(gl, quads.coc, targets.coc, {
      tColor: u(targets.color.texture),
      tDepth: u(targets.color.depthTexture),
      near: u(camera.near),
      far: u(camera.far),
      focus: u(currentFocus.current),
      cocScale: u(cocScale * dpr),
      maxCoc: u(maxCoc),
    })

    if (focusMap) {
      draw(gl, quads.focusMap, targets.result, {
        tInput: u(targets.coc.texture),
        maxCoc: u(maxCoc),
      })
    } else if (mode === 'gaussian') {
      renderGaussian(gl, pipeline)
      draw(gl, quads.mix, targets.result, {
        tSharp: u(targets.coc.texture),
        tBlurred: u(targets.halfB.texture),
        fullBlur: u(GAUSSIAN_FULL_BLUR * dpr),
      })
    } else {
      // half size: each sample covers 4 pixels, so small bright lights give solid discs, at a quarter of the cost
      draw(gl, quads.downsample, targets.halfA, { tInput: u(targets.coc.texture) })
      draw(gl, quads.bokeh, targets.halfB, {
        tInput: u(targets.halfA.texture),
        maxCoc: u(maxCoc / 2),
        hexagon: u(mode === 'hexagon'),
      })
      draw(gl, quads.bokehMix, targets.result, {
        tSharp: u(targets.coc.texture),
        tBokeh: u(targets.halfB.texture),
      })
    }
    output.render(gl, null, targets.result)
  }, 1)

  return null
}

export default DepthOfField
