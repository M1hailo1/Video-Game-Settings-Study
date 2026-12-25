import {
  BoxGeometry,
  BufferAttribute,
  Color,
  DataTexture,
  FloatType,
  GLSL3,
  HalfFloatType,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { FloatVertexAttributeTexture, MeshBVH, MeshBVHUniformStruct, SAH } from 'three-mesh-bvh'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'
import {
  blurFragment,
  bounceFragment,
  directFragment,
  finishFragment,
  LAYERS,
  pixelFragment,
  PROBES,
  probeBallFragment,
  probeBallVertex,
  probeFragment,
  screenVertex,
  surfaceFragment,
  surfaceVertex,
  temporalFragment,
} from './shaders.js'
import { createStation, HOLE, LIGHT_MAP } from './station.js'
import { createPictures } from './textures.js'

const MAX_PIXELS = 1_400_000
export const METHODS = ['off', 'baked', 'probes', 'rt'] // same order as the levels
const BAKE_FRAMES = 224
const SETTLED = 400 // frames after which live light stops being refined
const STRIDES = [1, 2, 4, 8, 16]
const HATCH = [3.7, 0.12, 3.5]
const WALLS = { red: '#d23a22', green: '#3f9a4a', blue: '#2f62c8', white: '#e9e6dc' }
export const WALL_COLORS = Object.keys(WALLS)

const numbers = (names, count = LAYERS) =>
  Array.from({ length: count }, (_, i) => [`${names}${i}`, { value: null }])

function dataTexture(data, filter) {
  const texture = new DataTexture(data, LIGHT_MAP, LIGHT_MAP, RGBAFormat, FloatType)
  texture.minFilter = texture.magFilter = filter
  texture.needsUpdate = true
  return texture
}

function createHatch(material) {
  const geometry = new BoxGeometry(...HATCH)
  const { count } = geometry.attributes.position
  const fill = (values) =>
    new BufferAttribute(new Float32Array(Array(count).fill(values).flat()), values.length)
  geometry.setAttribute('paint', fill([0.16, 0.15, 0.14, 0]))
  geometry.setAttribute('lightUv', fill([0, 0]))
  geometry.setAttribute('kind', fill([0]))
  return new Mesh(geometry, material)
}

export function createPipeline(gl, labels) {
  const { geometry, texels } = createStation()
  // building the tree reorders the triangles, so it has to happen before they are drawn
  const bvh = new MeshBVHUniformStruct()
  bvh.updateFrom(new MeshBVH(geometry, { strategy: SAH, maxLeafTris: 3 }))
  const lightUvs = new FloatVertexAttributeTexture()
  lightUvs.updateFrom(geometry.attributes.lightUv)
  const pictures = createPictures(labels)
  const maps = {
    places: dataTexture(texels.places, NearestFilter),
    normals: dataTexture(texels.normals, NearestFilter),
    colors: dataTexture(texels.colors, NearestFilter),
  }

  const half = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter }
  const exact = { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter }
  const target = (size, options) =>
    new WebGLRenderTarget(...size, { depthBuffer: false, ...options })
  const mapSize = [LIGHT_MAP, LIGHT_MAP]
  // live: what the station looks like now. baked: what it looked like when it was baked
  const createLight = () => ({
    direct: target(mapSize, half),
    bounces: [0, 1].map(() => target(mapSize, { ...half, count: LAYERS })),
    frames: 0,
    key: null,
  })
  const live = createLight()
  const baked = createLight()
  const probeSize = [PROBES.count[0] * PROBES.count[1], PROBES.count[2]]
  const probes = [0, 1].map(() => target(probeSize, { ...exact, count: 4 }))
  const surfaces = target([1, 1], { ...exact, count: 4, depthBuffer: true })
  surfaces.textures[1].type = surfaces.textures[2].type = HalfFloatType
  const found = target([1, 1], half)
  const history = [0, 1].map(() => target([1, 1], { ...exact, count: 2 }))
  const blurred = [0, 1].map(() => target([1, 1], half))
  const picture = target([1, 1])
  const sized = [surfaces, found, ...history, ...blurred, picture]

  const world = {
    bvh: { value: bvh },
    lightUvs: { value: lightUvs },
    hatchPlace: { value: new Vector3() },
    hatchHalf: { value: new Vector3(...HATCH).multiplyScalar(0.5) },
    sunDirection: { value: new Vector3() },
    sunLight: { value: new Color(1, 0.86, 0.66).multiplyScalar(6.5) },
    lampLight: { value: new Color(1, 0.66, 0.34).multiplyScalar(3.6) },
    wallColor: { value: new Color() },
    frame: { value: 0 },
    pictures: { value: pictures },
    ...Object.fromEntries(Object.entries(maps).map(([name, value]) => [name, { value }])),
    ...Object.fromEntries(numbers('probe')),
  }
  const eye = { value: new Vector3() }
  const screenShader = (fragmentShader, uniforms) =>
    new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: screenVertex,
      fragmentShader,
      uniforms: { ...world, ...uniforms },
      depthTest: false,
      depthWrite: false,
    })
  const slots = (...names) => Object.fromEntries(names.map((name) => [name, { value: null }]))
  const screen = {
    tPlace: { value: surfaces.textures[0] },
    tNormal: { value: surfaces.textures[1] },
    tColor: { value: surfaces.textures[2] },
    tLightUv: { value: surfaces.textures[3] },
  }
  const bounceSlots = () => ({
    ...slots('directMap'),
    ...Object.fromEntries(numbers('bounce')),
    weight: { value: 1 },
  })
  const lit = () => ({ ...slots('directMap', 'bounceMap'), bounced: { value: 0 } })
  const passes = {
    direct: screenShader(directFragment),
    bounce: screenShader(bounceFragment(4), bounceSlots()),
    bake: screenShader(bounceFragment(16), bounceSlots()),
    probe: screenShader(probeFragment, { ...lit(), weight: { value: 1 } }),
    pixel: screenShader(pixelFragment, { ...lit(), ...screen }),
    temporal: screenShader(temporalFragment, {
      ...screen,
      ...slots('tLight', 'lastLight', 'lastPlace'),
      lastToClip: { value: new Matrix4() },
      longest: { value: 0 },
    }),
    blur: screenShader(blurFragment, {
      ...screen,
      ...slots('tLight'),
      eye,
      stride: { value: 1 },
    }),
    finish: screenShader(finishFragment, {
      ...screen,
      ...slots('tLight', 'bounceMap'),
      eye,
      fromClip: { value: new Matrix4() },
      method: { value: 0 },
      onlyBounced: { value: false },
    }),
    fxaa: new ShaderMaterial({
      ...FXAAShader,
      uniforms: { tDiffuse: { value: picture.texture }, resolution: { value: new Vector2() } },
      depthTest: false,
      depthWrite: false,
    }),
  }

  const surfaceShader = (object) =>
    new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms: { ...world, object: { value: object } },
    })
  const scene = new Scene()
  const station = new Mesh(geometry, surfaceShader(1))
  const hatch = createHatch(surfaceShader(2))
  const balls = new InstancedMesh(
    new SphereGeometry(1, 20, 14),
    new ShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: probeBallVertex,
      fragmentShader: probeBallFragment,
      uniforms: world,
    }),
    PROBES.count[0] * PROBES.count[1] * PROBES.count[2],
  )
  scene.add(station, hatch, balls)
  for (const mesh of scene.children) mesh.frustumCulled = false

  const quad = new FullScreenQuad()
  const toClip = new Matrix4()
  const lastToClip = new Matrix4()
  const nothing = new Color(0, 0, 0)
  const oldColor = new Color()
  let probeKey = null
  let pixelKey = null
  let still = 0

  function draw(material, to, values = {}) {
    for (const [name, value] of Object.entries(values)) material.uniforms[name].value = value
    quad.material = material
    gl.setRenderTarget(to)
    quad.render(gl)
  }

  function arrange({ sun, open, wall }) {
    const angle = (sun * Math.PI) / 180
    world.sunDirection.value.set(Math.cos(angle), Math.sin(angle), 0.06).normalize()
    const z = -(open / 100) * (HATCH[2] + 0.1)
    world.hatchPlace.value.set(0.5, HOLE.top + HATCH[1] / 2, z)
    hatch.position.copy(world.hatchPlace.value)
    world.wallColor.value.set(WALLS[wall])
  }

  function addBounce(light, material, weight) {
    light.bounces.reverse()
    const [to, from] = light.bounces
    const values = { directMap: light.direct.texture, weight }
    from.textures.forEach((texture, i) => (values[`bounce${i}`] = texture))
    draw(material, to, values)
  }

  // a running average. When something changes, its memory stays short for a while, so old light fades
  const createAge = () => ({ frames: 0, start: 1 })
  const forget = (age) => {
    if (age.frames !== 0) Object.assign(age, { frames: -24, start: 6 })
  }
  const nextWeight = (age) => 1 / (Math.max(0, age.frames++) + age.start)
  const liveAge = createAge()
  const probeAge = createAge()

  function updateLive(key) {
    if (live.key !== key) {
      draw(passes.direct, live.direct)
      live.key = key
      forget(liveAge)
    }
    if (liveAge.frames < SETTLED) addBounce(live, passes.bounce, nextWeight(liveAge))
  }

  // real baking takes minutes or hours. This one is spread over a few seconds
  function updateBaked(state, key, now, onProgress) {
    if (baked.key !== key) {
      baked.key = key
      baked.frames = 0
    }
    if (baked.frames >= BAKE_FRAMES) return
    arrange(state)
    if (baked.frames === 0) draw(passes.direct, baked.direct)
    // the first frames only start the chain of bounces, so they are dropped from the average
    const { frames } = baked
    addBounce(baked, passes.bake, 1 / (frames < LAYERS ? 1 : frames - LAYERS + 1))
    baked.frames++
    arrange(now)
    if (baked.frames % 8 === 0) onProgress?.(baked.frames / BAKE_FRAMES)
  }

  const litBy = (bounces) => ({
    directMap: live.direct.texture,
    bounceMap: live.bounces[0].textures[Math.max(0, bounces - 2)],
    bounced: bounces > 1 ? 1 : 0,
  })

  function updateProbes(bounces, key) {
    if (probeKey !== key) {
      probeKey = key
      forget(probeAge)
    }
    if (probeAge.frames >= SETTLED) return
    probes.reverse()
    probes[1].textures.forEach((texture, i) => (world[`probe${i}`].value = texture))
    draw(passes.probe, probes[0], { ...litBy(bounces), weight: nextWeight(probeAge) })
    probes[0].textures.forEach((texture, i) => (world[`probe${i}`].value = texture))
  }

  function updatePixels(bounces, key, moved) {
    if (pixelKey !== key) {
      pixelKey = key
      still = 0
    }
    still = moved ? Math.min(still, 60) : still + 1
    draw(passes.pixel, found, litBy(bounces))
    history.reverse()
    draw(passes.temporal, history[0], {
      tLight: found.texture,
      lastLight: history[1].textures[0],
      lastPlace: history[1].textures[1],
      lastToClip,
      longest: still < 40 ? 8 : moved ? 40 : 600,
    })
    let source = history[0].textures[0]
    for (const stride of STRIDES) {
      draw(passes.blur, blurred[0], { tLight: source, stride })
      source = blurred[0].texture
      blurred.reverse()
    }
    return source
  }

  // shaders are only really compiled when first drawn, and that would freeze the picture
  // later, when a method is chosen
  let warm = false
  function warmUp() {
    warm = true
    draw(passes.probe, probes[0], { ...litBy(1), weight: 1 })
    draw(passes.bake, baked.bounces[0], { directMap: baked.direct.texture, weight: 1 })
  }

  return {
    setSize(width, height) {
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)))
      const [w, h] = [width, height].map((size) => Math.max(1, Math.round(size * scale)))
      for (const item of sized) item.setSize(w, h)
      passes.fxaa.uniforms.resolution.value.set(1 / w, 1 / h)
      still = 0
    },

    render(camera, { method, bounces, only, showProbes, bakedState, onProgress, ...state }) {
      const key = `${state.sun}|${state.open}|${state.wall}`
      const bakedKey = `${bakedState.sun}|${bakedState.open}|${bakedState.wall}`
      toClip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      eye.value.setFromMatrixPosition(camera.matrixWorld)
      world.frame.value = (world.frame.value + 1) % 4096
      arrange(state)
      gl.getClearColor(oldColor)
      const oldAlpha = gl.getClearAlpha()
      gl.setClearColor(nothing, 0)

      if (method !== 'off' && !warm) warmUp()
      if (method === 'baked') updateBaked(bakedState, bakedKey, state, onProgress)
      if (method === 'probes' || method === 'rt') updateLive(key)
      if (method === 'probes') updateProbes(bounces, `${key}|${bounces}`)

      balls.visible = method === 'probes' && showProbes
      gl.setRenderTarget(surfaces)
      gl.clear()
      gl.render(scene, camera)

      let light = null
      if (method === 'rt')
        light = updatePixels(bounces, `${key}|${bounces}`, !toClip.equals(lastToClip))
      lastToClip.copy(toClip)
      passes.finish.uniforms.fromClip.value.copy(toClip).invert()
      draw(passes.finish, picture, {
        tLight: light,
        bounceMap: baked.bounces[0].textures[bounces - 1],
        method: METHODS.indexOf(method),
        onlyBounced: only,
      })
      draw(passes.fxaa, null)
      gl.setClearColor(oldColor, oldAlpha)
    },

    dispose() {
      const lights = [live, baked].flatMap(({ direct, bounces }) => [direct, ...bounces])
      for (const item of [...sized, ...lights, ...probes, ...Object.values(maps)]) item.dispose()
      for (const item of [...Object.values(passes), bvh, lightUvs, pictures, quad]) item.dispose()
      for (const mesh of scene.children) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      balls.dispose()
    },
  }
}
