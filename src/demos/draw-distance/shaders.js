import {
  BackSide,
  Color,
  DoubleSide,
  MeshDepthMaterial,
  MeshLambertMaterial,
  RGBADepthPacking,
  ShaderMaterial,
  FrontSide,
  MeshPhongMaterial,
} from 'three'
import { LEVEL_COLORS } from './lod.js'

export const HAZE = new Color('#c4d6e2')
export const SUN = [0.62, 0.52, 0.36]

const tint = (level) => ({ value: new Color(LEVEL_COLORS[level]) })

const showLevel = /* glsl */ `
  if (view > 0.5) {
    float bright = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1));
    diffuseColor.rgb = levelColor * (0.35 + bright * 1.5) * viewStrength;
  }
`

// spot = position and size, look = rotation, fade and shade of one copy
const copyAttributes = /* glsl */ `
  attribute vec4 spot;
  attribute vec3 look;
  varying float vFade;
  varying float vShade;
  vec3 turned(vec3 v, float angle) {
    float s = sin(angle), c = cos(angle);
    return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s);
  }
`

function patchVertex(shader, flat) {
  const turn = flat
    ? 'atan(cameraPosition.x - spot.x, cameraPosition.z - spot.z)' // always faces the camera
    : 'look.x'
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${copyAttributes}`)
    .replace(
      '#include <beginnormal_vertex>',
      // a picture has no shape of its own, so it is lit as if it leaned towards the sky
      flat
        ? `vec3 objectNormal = normalize(turned(vec3(0.0, 0.75, 0.65), ${turn}));`
        : `#include <beginnormal_vertex>\nobjectNormal = turned(objectNormal, ${turn});`,
    )
    .replace(
      '#include <begin_vertex>',
      `vec3 transformed = turned(position, ${turn}) * spot.w + spot.xyz;
      vFade = look.y;
      vShade = look.z;`,
    )
}

export function copyMaterial(level, uniforms, picture) {
  const material = new MeshLambertMaterial({
    vertexColors: true,
    side: picture ? DoubleSide : FrontSide,
    map: picture ?? null,
    alphaTest: picture ? 0.45 : 0,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      levelColor: tint(level),
      viewStrength: { value: 1 },
    })
    patchVertex(shader, Boolean(picture))
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vFade;
        varying float vShade;
        uniform float view;
        uniform vec3 levelColor;
        uniform float viewStrength;`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        // two versions share the pixels while one turns into the other
        float grid = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
        if (vFade > 0.0 ? grid > vFade : grid < -vFade) discard;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\ndiffuseColor.rgb *= vShade;\n${showLevel}`,
      )
  }
  material.customProgramCacheKey = () => (picture ? 'copy-picture' : 'copy')
  return material
}

export function copyDepthMaterial() {
  const material = new MeshDepthMaterial({ depthPacking: RGBADepthPacking })
  material.onBeforeCompile = (shader) => patchVertex(shader, false)
  material.customProgramCacheKey = () => 'copy-depth'
  return material
}

export function groundMaterial(level, uniforms, map, grain) {
  const material = new MeshLambertMaterial({ map })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      levelColor: tint(level),
      viewStrength: { value: 0.45 },
      grain: { value: grain },
    })
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float view;
        uniform vec3 levelColor;
        uniform float viewStrength;
        uniform sampler2D grain;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float near = texture2D(grain, vMapUv * 260.0).r * texture2D(grain, vMapUv * 47.0).r * 4.0;
        diffuseColor.rgb *= mix(1.0, near, 0.55);
        ${showLevel}`,
      )
  }
  material.customProgramCacheKey = () => 'ground'
  return material
}

// small waves and more sky the flatter you look at it
export function waterMaterial(time) {
  const material = new MeshPhongMaterial({ color: '#1f5a70', specular: '#ffd9a0', shininess: 120 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { time, sky: { value: new Color('#9fc0da') } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vPlace;\nuniform float time;\nuniform vec3 sky;',
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
        vec2 p = vPlace.xz;
        vec2 wave = 0.03 * cos(p * 0.9 + time * vec2(1.3, 1.1) + 1.7 * sin(p.yx * 0.31 + time * 0.5));
        wave += 0.02 * cos(p.yx * 2.3 - time * 1.9 + 2.0 * sin(p * 0.7));
        wave *= smoothstep(700.0, 80.0, length(vViewPosition));
        normal = normalize(normal + (viewMatrix * vec4(wave.x, 0.0, wave.y, 0.0)).xyz);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float edge = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.0);
        outgoingLight = mix(outgoingLight, sky, 0.08 + 0.8 * edge * edge * edge * edge);
        #include <opaque_fragment>`,
      )
  }
  return material
}

export const skyMaterial = () =>
  new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: {
      haze: { value: HAZE },
      fogShown: { value: HAZE.clone().convertLinearToSRGB() },
      time: { value: 0 },
      plain: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vRay;
      void main() {
        vRay = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 haze;
      uniform vec3 fogShown;
      uniform float time;
      uniform float plain;
      varying vec3 vRay;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float clouds(vec2 p) {
        float sum = 0.0, size = 0.5;
        for (int i = 0; i < 6; i++) { sum += noise(p) * size; p = p * 2.07 + 3.1; size *= 0.5; }
        return sum;
      }
      void main() {
        vec3 ray = normalize(vRay);
        vec3 sun = normalize(vec3(${SUN.join(', ')}));
        float up = max(ray.y, 0.0);
        vec3 color = mix(haze, vec3(0.13, 0.33, 0.68), pow(up, 0.55));
        float facing = max(dot(ray, sun), 0.0);
        color += vec3(1.0, 0.75, 0.45) * (pow(facing, 12.0) * 0.18 + pow(facing, 900.0) * 6.0);
        if (up > 0.02) {
          vec2 spot = ray.xz / (up + 0.12) * 1.5 + time * 0.004;
          float cover = smoothstep(0.46, 0.72, clouds(spot));
          float thick = clouds(spot + sun.xz * 0.12);
          vec3 cloud = mix(vec3(1.05, 1.0, 0.95), vec3(0.62, 0.68, 0.76), smoothstep(0.45, 0.85, thick));
          color = mix(color, cloud, cover * smoothstep(0.02, 0.2, up) * 0.9);
        }
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // three.js adds fog last, so to match it the sky needs its color here, after everything
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogShown, plain * (1.0 - smoothstep(0.3, 0.62, ray.y)));
      }
    `,
  })
