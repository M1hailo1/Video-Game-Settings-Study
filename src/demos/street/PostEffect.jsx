import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { HalfFloatType, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget } from 'three'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { LOUPE_BOX, LOUPE_GAP, LOUPE_MARGIN, LOUPE_PIXELS } from './loupe.js'

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`

// copies the finished image to the screen and draws the two magnified squares over it
const screenShader = `
uniform sampler2D before;
uniform sampler2D after;
uniform bool showBefore;
uniform bool loupe;
uniform vec2 corner;
uniform float box;
uniform float gap;
uniform float pixels;

bool inside(vec2 p, float size) {
  return all(greaterThanEqual(p, vec2(0.0))) && all(lessThan(p, vec2(size)));
}

void main() {
  ivec2 here = ivec2(gl_FragCoord.xy);
  gl_FragColor = showBefore ? texelFetch(before, here, 0) : texelFetch(after, here, 0);
  if (!loupe) return;

  vec2 p = gl_FragCoord.xy - vec2(${LOUPE_MARGIN}.0) * box / ${LOUPE_BOX}.0;
  vec2 q = p - vec2(box + gap, 0.0);
  if (inside(p, box)) {
    gl_FragColor = texelFetch(before, ivec2(corner + floor(p / box * pixels)), 0);
  } else if (inside(q, box)) {
    gl_FragColor = texelFetch(after, ivec2(corner + floor(q / box * pixels)), 0);
  } else {
    vec2 r = gl_FragCoord.xy - corner;
    if (inside(r + 4.0, pixels + 8.0) && !inside(r, pixels)) {
      gl_FragColor = vec4(vec3(inside(r + 2.0, pixels + 4.0) ? 1.0 : 0.0), 1.0);
    }
  }
}`

function quad(fragmentShader, uniforms) {
  return new FullScreenQuad(
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  )
}

function setUniforms(fsQuad, values) {
  const { uniforms } = fsQuad.material
  for (const [name, value] of Object.entries(values)) {
    uniforms[name] ??= { value }
    uniforms[name].value = value
  }
}

function createPipeline(gl, fragmentShader) {
  const display = { depthBuffer: false }
  const targets = {
    scene: new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      samples: Math.min(4, gl.capabilities.maxSamples),
    }),
    effect: new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false }),
    before: new WebGLRenderTarget(1, 1, display),
    after: new WebGLRenderTarget(1, 1, display),
  }
  return {
    targets,
    effect: quad(fragmentShader, {}),
    screen: quad(screenShader, {
      before: { value: targets.before.texture },
      pixels: { value: LOUPE_PIXELS },
    }),
    toDisplay: new OutputPass(),
  }
}

// first magnified pixel, kept inside the image
function loupeCorner(spot, max) {
  return Math.min(Math.max(Math.floor(spot * max - LOUPE_PIXELS / 2), 0), max - LOUPE_PIXELS)
}

// draws the scene, runs one full-screen shader on it and shows the result with a magnifier.
// The shader gets `image`, `resolution`, `time`, `frame` and everything in `values`.
// space: 'linear' runs it on the HDR image, 'display' on the final colors after tone mapping.
// renderScale below 1 draws the scene smaller and stretches it, like upscaling.
// showBefore shows the untouched image, for the left side of the comparison.
// spotRef holds the magnified point, 0 to 1. It follows the mouse, or the point `home` in the
// scene while the mouse is elsewhere; only the main canvas moves it
function PostEffect({
  fragmentShader,
  values,
  space = 'linear',
  renderScale = 1,
  enabled,
  loupe,
  spotRef,
  home,
  showBefore = false,
}) {
  const gl = useThree((state) => state.gl)
  const size = useThree((state) => state.size)
  const dpr = useThree((state) => state.viewport.dpr)
  const surface = useThree((state) => state.events.connected)
  const hovering = useRef(false)
  const pipeline = useMemo(() => createPipeline(gl, fragmentShader), [gl, fragmentShader])

  useEffect(() => {
    const width = Math.round(size.width * dpr)
    const height = Math.round(size.height * dpr)
    const { scene, ...full } = pipeline.targets
    scene.setSize(Math.round(width * renderScale), Math.round(height * renderScale))
    Object.values(full).forEach((target) => target.setSize(width, height))
  }, [pipeline, size, dpr, renderScale])

  useEffect(() => {
    if (showBefore || !surface) return
    const move = (event) => {
      const rect = surface.getBoundingClientRect()
      hovering.current = true
      spotRef.current = [
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height,
      ]
    }
    const leave = () => {
      hovering.current = false
    }
    surface.addEventListener('pointermove', move)
    surface.addEventListener('pointerleave', leave)
    return () => {
      surface.removeEventListener('pointermove', move)
      surface.removeEventListener('pointerleave', leave)
    }
  }, [surface, showBefore, spotRef])

  useEffect(
    () => () => {
      Object.values(pipeline.targets).forEach((target) => target.dispose())
      for (const pass of [pipeline.effect, pipeline.screen]) {
        pass.material.dispose()
        pass.dispose()
      }
      pipeline.toDisplay.dispose()
    },
    [pipeline],
  )

  useFrame(({ scene, camera, clock }) => {
    const { targets, effect, screen, toDisplay } = pipeline
    const { width, height } = targets.before
    gl.setRenderTarget(targets.scene)
    gl.render(scene, camera)
    toDisplay.render(gl, targets.before, targets.scene)
    if (enabled) {
      const linear = space === 'linear'
      setUniforms(effect, {
        ...values,
        image: (linear ? targets.scene : targets.before).texture,
        resolution: new Vector2(width, height),
        time: clock.elapsedTime,
        frame: gl.info.render.frame,
      })
      gl.setRenderTarget(linear ? targets.effect : targets.after)
      effect.render(gl)
      if (linear) toDisplay.render(gl, targets.after, targets.effect)
    }

    if (!showBefore && !hovering.current) {
      const point = new Vector3(...home).project(camera)
      spotRef.current = [(point.x + 1) / 2, (point.y + 1) / 2]
    }
    const scale = width / size.width
    const [x, y] = spotRef.current
    setUniforms(screen, {
      after: (enabled ? targets.after : targets.before).texture,
      showBefore,
      loupe,
      corner: new Vector2(loupeCorner(x, width), loupeCorner(y, height)),
      box: LOUPE_BOX * scale,
      gap: LOUPE_GAP * scale,
    })
    gl.setRenderTarget(null)
    screen.render(gl)
  }, 1)

  return null
}

export default PostEffect
