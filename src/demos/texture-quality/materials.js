import {
  CompressedTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RepeatWrapping,
  RGB_S3TC_DXT1_Format,
  SRGBColorSpace,
  Vector2,
} from 'three'
import { TEXTURE_IDS } from './bake.js'
import { LEVELS } from './memory.js'

const ROUGHNESS = { ruler: 0.38, toolbox: 0.45, tin: 0.4, book: 0.6, clock: 0.5 }

// a lower level is the same texture without its biggest mipmaps, like in real games
const chainFor = (baked, id, level, compressed) =>
  baked[id][compressed ? 'packed' : 'plain'].slice(LEVELS.length - 1 - LEVELS.indexOf(level))

export function sceneBytes(baked, level, compressed) {
  let bytes = 0
  for (const id of TEXTURE_IDS) {
    for (const mip of chainFor(baked, id, level, compressed)) bytes += mip.data.byteLength
  }
  return bytes
}

function createTexture(chain, compressed) {
  const { data, width, height } = chain[0]
  const texture = compressed
    ? new CompressedTexture(chain, width, height, RGB_S3TC_DXT1_Format)
    : new DataTexture(data, width, height)
  texture.mipmaps = chain
  texture.generateMipmaps = false
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 16
  texture.needsUpdate = true
  return texture
}

const PARS = /* glsl */ `
  uniform vec2 uSize;
  uniform float uBlur;
  uniform float uDensity;
  // how many mipmaps too small or too big the texture is for this pixel, 0 = one texel per pixel
  float textureFit(vec2 uv) {
    vec2 dx = dFdx(uv * uSize);
    vec2 dy = dFdy(uv * uSize);
    float major = max(length(dx), length(dy));
    float minor = abs(dx.x * dy.y - dx.y * dy.x) / max(major, 1e-6);
    return log2(max(max(major / 16.0, minor), 1e-6));
  }
  #include <map_pars_fragment>
`

// blur skips the sharpest mipmaps, as if they weren't loaded yet
const MAP = /* glsl */ `
  float fit = textureFit(vMapUv);
  vec4 sampledDiffuseColor = texture2D(map, vMapUv, max(0.0, uBlur - max(fit, 0.0)));
  diffuseColor *= sampledDiffuseColor;
`

const DENSITY = /* glsl */ `
  #include <dithering_fragment>
  if (uDensity > 0.5) {
    float shown = fit - uBlur;
    vec3 tint = mix(vec3(1.0, 0.30, 0.24), vec3(0.25, 0.80, 0.42), smoothstep(-0.8, -0.6, shown));
    tint = mix(tint, vec3(0.25, 0.55, 1.0), smoothstep(0.9, 1.1, shown));
    float detail = dot(sampledDiffuseColor.rgb, vec3(0.3, 0.6, 0.1));
    gl_FragColor.rgb = tint * (0.45 + 0.65 * sqrt(detail));
  }
`

export function createMaterials(baked, level, compressed) {
  const materials = {}
  for (const id of TEXTURE_IDS) {
    const chain = chainFor(baked, id, level, compressed)
    const material = new MeshStandardMaterial({
      map: createTexture(chain, compressed),
      roughness: ROUGHNESS[id] ?? 0.85,
    })
    const uniforms = {
      uSize: { value: new Vector2(chain[0].width, chain[0].height) },
      uBlur: { value: 0 },
      uDensity: { value: 0 },
    }
    material.userData.uniforms = uniforms
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <map_pars_fragment>', PARS)
        .replace('#include <map_fragment>', MAP)
        .replace('#include <dithering_fragment>', DENSITY)
    }
    materials[id] = material
  }
  return materials
}

export function updateMaterials(materials, density, blurOf = () => 0) {
  for (const id of TEXTURE_IDS) {
    const { uniforms } = materials[id].userData
    uniforms.uBlur.value = blurOf(id)
    uniforms.uDensity.value = density ? 1 : 0
  }
}

export function disposeMaterials(materials) {
  for (const material of Object.values(materials)) {
    material.map.dispose()
    material.dispose()
  }
}
