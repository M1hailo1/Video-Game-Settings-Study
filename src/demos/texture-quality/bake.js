import {
  CanvasTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three'
import { buildMips, compressBC1 } from './compress.js'
import { LAYERS } from './layers.js'
import { COMMON, SURFACES } from './surfaces.js'

// width and height on Ultra, each lower level halves both
export const SIZES = {
  bench: [2048, 2048],
  bricks: [2048, 2048],
  map: [2048, 1536],
  ruler: [2048, 256],
  book: [768, 1024],
  blueprint: [1024, 768],
  toolbox: [1024, 1024],
  tin: [1024, 512],
  crate: [1024, 1024],
  cloth: [1024, 1024],
  clock: [1024, 1024],
}

export const TEXTURE_IDS = Object.keys(SIZES)

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const main = /* glsl */ `
  uniform sampler2D uLayer;
  varying vec2 vUv;
  void main() {
    vec4 layer = texture2D(uLayer, vUv);
    vec3 color = mix(surface(vUv), layer.rgb, layer.a * 0.94);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`

function drawLayer(id, width, height, text) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  LAYERS[id]?.(canvas.getContext('2d'), width, height, text)
  return new CanvasTexture(canvas)
}

const pause = () => new Promise((resolve) => setTimeout(resolve))

async function bake(ids, text) {
  const renderer = new WebGLRenderer({ antialias: false })
  const scene = new Scene()
  const camera = new OrthographicCamera()
  const quad = new Mesh(new PlaneGeometry(2, 2))
  quad.frustumCulled = false
  scene.add(quad)
  const baked = {}

  try {
    for (const id of ids) {
      const [width, height] = SIZES[id]
      const target = new WebGLRenderTarget(width, height, { depthBuffer: false })
      const layer = drawLayer(id, width, height, text)
      quad.material = new ShaderMaterial({
        uniforms: {
          uLayer: { value: layer },
          uTexel: { value: new Vector2(1 / width, 1 / height) },
        },
        vertexShader,
        fragmentShader: COMMON + SURFACES[id] + main,
      })
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      const pixels = new Uint8Array(width * height * 4)
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels)
      layer.dispose()
      quad.material.dispose()
      target.dispose()

      const plain = buildMips(pixels, width, height)
      baked[id] = { plain, packed: plain.map(compressBC1) }
      // one texture at a time, so the page doesn't freeze
      await pause()
    }
  } finally {
    quad.geometry.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return baked
}

let users = 0
let common = null
let maps = {}

// both compare sides share one set; it takes over 100 MB of ordinary memory, so it goes when nobody needs it.
// Only the map has text in the language of the site, so only it is drawn again when that changes
export async function acquireTextures(language, mapText) {
  users++
  common ??= bake(TEXTURE_IDS.filter((id) => id !== 'map'))
  maps[language] ??= bake(['map'], mapText)
  try {
    const [rest, map] = await Promise.all([common, maps[language]])
    return { ...rest, ...map }
  } catch (error) {
    common = null
    maps = {}
    throw error
  }
}

export function releaseTextures() {
  users--
  setTimeout(() => {
    if (users > 0) return
    common = null
    maps = {}
  })
}
