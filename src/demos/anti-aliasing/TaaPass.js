import { HalfFloatType, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three'
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js'

const JITTER_FRAMES = 8
const BLEND = 0.1

function halton(index, base) {
  let fraction = 1
  let result = 0
  while (index > 0) {
    fraction /= base
    result += fraction * (index % base)
    index = Math.floor(index / base)
  }
  return result
}

const JITTER = Array.from({ length: JITTER_FRAMES }, (_, i) => [
  halton(i + 1, 2) - 0.5,
  halton(i + 1, 3) - 0.5,
])

const resolveShader = {
  uniforms: {
    tCurrent: { value: null },
    tHistory: { value: null },
    texel: { value: new Vector2() },
    blend: { value: 1 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // clamping history to the current 3x3 neighbourhood is what keeps ghost trails short
  fragmentShader: /* glsl */ `
    uniform sampler2D tCurrent;
    uniform sampler2D tHistory;
    uniform vec2 texel;
    uniform float blend;
    varying vec2 vUv;
    void main() {
      vec3 current = texture2D(tCurrent, vUv).rgb;
      vec3 low = current;
      vec3 high = current;
      for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
          vec3 near = texture2D(tCurrent, vUv + vec2(x, y) * texel).rgb;
          low = min(low, near);
          high = max(high, near);
        }
      }
      vec3 history = clamp(texture2D(tHistory, vUv).rgb, low, high);
      gl_FragColor = vec4(mix(history, current, blend), 1.0);
    }
  `,
}

const copyShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: resolveShader.vertexShader,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    void main() {
      gl_FragColor = texture2D(tDiffuse, vUv);
    }
  `,
}

// no motion vectors, so moving things smear more than in a real game's TAA
export class TaaPass extends Pass {
  constructor(scene, camera) {
    super()
    this.scene = scene
    this.camera = camera
    this.needsSwap = false
    this.frame = 0

    this.current = new WebGLRenderTarget(1, 1, { type: HalfFloatType })
    this.history = [0, 1].map(
      () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false }),
    )
    this.resolve = new FullScreenQuad(new ShaderMaterial(resolveShader))
    this.copy = new FullScreenQuad(new ShaderMaterial(copyShader))
  }

  setSize(width, height) {
    this.current.setSize(width, height)
    this.history.forEach((target) => target.setSize(width, height))
    this.resolve.material.uniforms.texel.value.set(1 / width, 1 / height)
    this.frame = 0
  }

  render(renderer, writeBuffer, readBuffer) {
    const { width, height } = this.current
    const [jitterX, jitterY] = JITTER[this.frame % JITTER_FRAMES]

    this.camera.setViewOffset(width, height, jitterX, jitterY, width, height)
    renderer.setRenderTarget(this.current)
    renderer.clear()
    renderer.render(this.scene, this.camera)
    this.camera.clearViewOffset()

    const [previous, next] = this.frame % 2 ? this.history : [...this.history].reverse()
    const uniforms = this.resolve.material.uniforms
    uniforms.tCurrent.value = this.current.texture
    uniforms.tHistory.value = previous.texture
    uniforms.blend.value = this.frame === 0 ? 1 : BLEND
    renderer.setRenderTarget(next)
    this.resolve.render(renderer)

    this.copy.material.uniforms.tDiffuse.value = next.texture
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer)
    this.copy.render(renderer)

    this.frame++
  }

  dispose() {
    this.current.dispose()
    this.history.forEach((target) => target.dispose())
    this.resolve.dispose()
    this.resolve.material.dispose()
    this.copy.dispose()
    this.copy.material.dispose()
  }
}
