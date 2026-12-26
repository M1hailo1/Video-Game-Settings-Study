import {
  CustomBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  ShaderMaterial,
} from 'three'
import { ahead, pointAt, SLOTS } from './mine.js'
import { createRandom } from '../difficulty/fight.js'

const EACH = 26
const FLAMES = 9
const TOTAL = EACH * SLOTS

const vertexShader = `
attribute vec4 spot;
attribute vec4 look;
attribute float turn;
varying vec2 vAt;
varying vec4 vLook;
varying float vSeed;
varying float vDepth;
void main() {
  vAt = position.xy * 2.0;
  vLook = look;
  vSeed = turn;
  float c = cos(turn), s = sin(turn);
  vec4 view = viewMatrix * vec4(spot.xyz, 1.0);
  view.xy += mat2(c, s, -s, c) * position.xy * 2.0 * spot.w;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}`

// look = color + how much it covers. Fire covers nothing and only adds light
const fragmentShader = `
varying vec2 vAt;
varying vec4 vLook;
varying float vSeed;
varying float vDepth;
uniform float flash;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float cloud = noise(vAt * 2.2 + vSeed * 9.0) * 0.6 + noise(vAt * 5.1 - vSeed * 4.0) * 0.4;
  float shape = smoothstep(1.0, 0.15, length(vAt) + (0.5 - cloud) * 0.8);
  // it gets thin right in front of the eyes instead of being cut
  shape *= smoothstep(0.3, 1.8, vDepth);
  float dark = exp(-vDepth * 0.055);
  bool fire = vLook.a < 0.0;
  if (fire) {
    gl_FragColor = vec4(vLook.rgb * shape * (0.6 + cloud), 0.0);
  } else {
    float cover = shape * vLook.a;
    vec3 color = vLook.rgb * (0.55 + cloud * 0.8) * dark * (1.0 + flash * vec3(1.3, 0.7, 0.3));
    gl_FragColor = vec4(color * cover, cover);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// fire, smoke and dust in one draw call
export function createPuffs() {
  const plane = new PlaneGeometry(1, 1)
  const geometry = new InstancedBufferGeometry()
  geometry.index = plane.index
  geometry.setAttribute('position', plane.attributes.position)
  const attributes = {
    spot: new InstancedBufferAttribute(new Float32Array(TOTAL * 4), 4),
    look: new InstancedBufferAttribute(new Float32Array(TOTAL * 4), 4),
    turn: new InstancedBufferAttribute(new Float32Array(TOTAL), 1),
  }
  for (const [name, value] of Object.entries(attributes)) geometry.setAttribute(name, value)
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { flash: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 2

  const seeds = createRandom(99)
  const parts = Array.from({ length: EACH }, () => [seeds(), seeds(), seeds(), seeds()])

  function update(run, flash) {
    const { spot, look, turn } = attributes
    const puffs = []
    for (const event of run.events) {
      const age = run.time - event.born
      const blast = event.kind === 'blast'
      const inward = -Math.sign(event.side)
      parts.forEach(([a, b, c, d], i) => {
        const fire = blast && i < FLAMES
        const since = blast ? age : age - 0.65
        const life = fire ? 0.35 + a * 0.35 : 3 + a * 3.5
        const t = since / life
        if (t < 0 || t > 1) return
        const spread = 1 - Math.exp(-since * (fire ? 7 : 2.4))
        const reach = (blast ? 2.6 : 1.1) * spread
        const at = pointAt(
          event.s + (b - 0.5) * 2 * reach,
          event.side + (blast ? inward * c * reach * 0.9 : (c - 0.5) * 2 * reach),
          (blast ? event.height : 0.25) + (d - 0.4) * reach * 0.8 + t * 0.25,
        )
        const size = (fire ? 0.3 : 0.4) + spread * (blast ? 0.75 : 0.5) + (fire ? 0 : t * 0.5)
        const near = Math.abs(ahead(run.way, event.s))
        const color = fire
          ? [6 * (1 - t) ** 3, 2.7 * (1 - t) ** 3.6, 0.7 * (1 - t) ** 4, -1]
          : [0.2, 0.16, 0.12, (1 - t) ** 1.4 * Math.min(1, since * 5) * (blast ? 0.5 : 0.34)]
        puffs.push({ at, size, color, turn: a * 6 + t * (b - 0.5), near })
      })
    }
    // blended from the farthest to the closest
    puffs.sort((a, b) => b.near - a.near)
    puffs.forEach((puff, i) => {
      spot.setXYZW(i, ...puff.at, puff.size)
      look.setXYZW(i, ...puff.color)
      turn.setX(i, puff.turn)
    })
    for (const value of Object.values(attributes)) value.needsUpdate = true
    geometry.instanceCount = puffs.length
    material.uniforms.flash.value = flash
  }

  return {
    mesh,
    update,
    dispose() {
      plane.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
