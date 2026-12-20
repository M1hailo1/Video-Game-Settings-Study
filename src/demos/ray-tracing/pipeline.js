import {
  BoxGeometry,
  Color,
  CubeCamera,
  FloatType,
  GLSL3,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
} from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'
import {
  countFragment,
  distanceFragment,
  finishFragment,
  meshVertex,
  rasterFragment,
  screenVertex,
  spatialFragment,
  temporalFragment,
  traceFragment,
} from './shaders.js'
import { ballAt, LIGHT_POWER, LIGHTS, OBJECTS, ROOM, WALLS } from './world.js'

const MAX_PIXELS = 1_400_000
const STRIDES = [1, 2, 4, 8, 16]
const SURFACES = [...OBJECTS, ...WALLS]
const BALL = OBJECTS.findIndex((object) => object.moving)
const COUNT_INTERVAL = 500
const OUTSIDE = new Color(0.004, 0.005, 0.008)

function wallMesh({ axis, side }, material) {
  const sizes = [
    [ROOM.z * 2, ROOM.y],
    [ROOM.x * 2, ROOM.z * 2],
    [ROOM.x * 2, ROOM.y],
  ]
  const mesh = new Mesh(new PlaneGeometry(...sizes[axis]), material)
  mesh.position.set(0, ROOM.y / 2, 0)
  if (axis === 0) {
    mesh.position.x = side * ROOM.x
    mesh.rotation.y = (-side * Math.PI) / 2
  } else if (axis === 1) {
    mesh.position.y = side < 0 ? 0 : ROOM.y
    mesh.rotation.x = (side * Math.PI) / 2
  } else {
    mesh.position.z = side * ROOM.z
    mesh.rotation.y = side > 0 ? Math.PI : 0
  }
  return mesh
}

function objectMesh({ shape, at, radius, half, turn = 0 }, material) {
  const geometry =
    shape === 'sphere'
      ? new SphereGeometry(radius, 64, 40)
      : new BoxGeometry(...half.map((v) => v * 2))
  const mesh = new Mesh(geometry, material)
  mesh.position.set(...at)
  mesh.rotation.y = turn
  return mesh
}

function screenShader(fragmentShader, uniforms) {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: screenVertex,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
  })
}

function meshShader(fragmentShader, uniforms) {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: meshVertex,
    fragmentShader,
    uniforms,
  })
}

const maps = (...names) => Object.fromEntries(names.map((name) => [name, { value: null }]))

export function createPipeline(gl) {
  // surfaces and keys must not be blended between pixels, so these are read without smoothing
  const exact = { type: FloatType, minFilter: NearestFilter, magFilter: NearestFilter }
  const smooth = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter }

  const shadowMap = new WebGLCubeRenderTarget(512, exact)
  const probe = new WebGLCubeRenderTarget(256, {
    ...smooth,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
  })
  // stands in for the probe while the probe itself is being drawn
  const noProbe = new WebGLCubeRenderTarget(1, smooth)
  const shared = {
    lightHalf: { value: new Vector2() },
    lightPower: { value: LIGHT_POWER },
    ambient: { value: 0.13 },
    probe: { value: probe.texture },
  }

  const scene = new Scene()
  scene.background = OUTSIDE
  const useProbe = { value: false }
  const meshes = SURFACES.map((surface) => {
    const material = meshShader(rasterFragment, {
      ...shared,
      useProbe,
      shadowMap: { value: shadowMap.texture },
      color: { value: new Color(surface.color) },
      metal: { value: surface.metal ? 1 : 0 },
      roughness: { value: surface.roughness ?? 0 },
      shine: { value: surface.shine ?? 0 },
      pattern: { value: surface.pattern ?? 0 },
      lampSurface: { value: surface.axis === 1 && surface.side === 1 },
    })
    const mesh = surface.shape ? objectMesh(surface, material) : wallMesh(surface, material)
    scene.add(mesh)
    return mesh
  })
  const lamp = new Vector3(0, ROOM.y - 0.01, 0)
  const distance = meshShader(distanceFragment, { lamp: { value: lamp } })
  const shadowCamera = new CubeCamera(0.02, 20, shadowMap)
  shadowCamera.position.copy(lamp)
  const probeCamera = new CubeCamera(0.05, 20, probe)
  probeCamera.position.set(0, 1.6, 0.4)

  const view = {
    inverseViewProjection: { value: new Matrix4() },
    lastViewProjection: { value: new Matrix4() },
    eye: { value: new Vector3() },
    lastEye: { value: new Vector3() },
  }
  const places = OBJECTS.map(({ at, radius = 0 }) => new Vector4(...at, radius))
  const trace = screenShader(traceFragment, {
    ...shared,
    ...view,
    outside: { value: OUTSIDE },
    level: { value: 1 },
    samples: { value: 1 },
    frame: { value: 0 },
    places: { value: places },
    halves: {
      value: OBJECTS.map(({ half = [0, 0, 0], turn = 0 }) => new Vector4(...half, turn)),
    },
    colors: {
      value: SURFACES.map(({ color, metal }) => {
        const { r, g, b } = new Color(color)
        return new Vector4(r, g, b, metal ? 1 : 0)
      }),
    },
    finishes: {
      value: SURFACES.map(
        ({ roughness = 0, shine = 0, pattern = 0 }) => new Vector4(roughness, shine, pattern, 0),
      ),
    },
  })
  const temporal = screenShader(temporalFragment, {
    ...view,
    ...maps('diffuseMap', 'specularMap', 'normalMap', 'albedoMap'),
    ...maps('lastDiffuse', 'lastSpecular', 'lastNormal', 'lastAlbedo'),
    maxHistory: { value: 1 },
    still: { value: false },
    restart: { value: true },
  })
  const spatial = screenShader(spatialFragment, {
    ...maps('diffuseMap', 'specularMap', 'specularKeys', 'normalMap', 'albedoMap'),
    stride: { value: 1 },
  })
  const finish = screenShader(finishFragment, {
    ...maps('diffuseMap', 'specularMap', 'albedoMap'),
    traced: { value: false },
  })
  const count = screenShader(countFragment, maps('diffuseMap'))
  const fxaa = new ShaderMaterial({
    ...FXAAShader,
    uniforms: { tDiffuse: { value: null }, resolution: { value: new Vector2() } },
    depthTest: false,
    depthWrite: false,
  })

  const makeTarget = (options) => new WebGLRenderTarget(1, 1, { depthBuffer: false, ...options })
  const makePair = (options) => [makeTarget(options), makeTarget(options)]
  const traced = makePair({ ...exact, count: 4 })
  const history = makePair({ ...smooth, count: 2 })
  const blurred = makePair({ ...smooth, count: 2 })
  const raster = makeTarget({ ...smooth, depthBuffer: true, samples: 4 })
  const picture = makeTarget()
  const counter = makeTarget(exact)
  const counted = new Float32Array(4)
  const sized = [...traced, ...history, ...blurred, raster, picture]

  const quad = new FullScreenQuad()
  const viewProjection = new Matrix4()
  let lastOptions = null
  let lastTime = null
  let lastLight = null
  let lastCount = 0
  let counting = false
  let disposed = false

  function draw(material, target, values = {}) {
    for (const [name, value] of Object.entries(values)) material.uniforms[name].value = value
    quad.material = material
    gl.setRenderTarget(target)
    quad.render(gl)
  }

  function drawShadowMap() {
    scene.overrideMaterial = distance
    shadowCamera.update(gl, scene)
    scene.overrideMaterial = null
  }

  // a probe is a photo taken once, so things that move are left out of it
  function takeProbe() {
    const hidden = meshes.filter((_, i) => SURFACES[i].metal || SURFACES[i].moving)
    for (const mesh of hidden) mesh.visible = false
    useProbe.value = false
    shared.probe.value = noProbe.texture
    drawShadowMap()
    probeCamera.update(gl, scene)
    for (const mesh of hidden) mesh.visible = true
    useProbe.value = true
    shared.probe.value = probe.texture
  }

  function updateCount(onCount) {
    const now = performance.now()
    if (counting || now - lastCount < COUNT_INTERVAL) return
    lastCount = now
    counting = true
    draw(count, counter, { diffuseMap: traced[0].textures[0] })
    gl.readRenderTargetPixelsAsync(counter, 0, 0, 1, 1, counted)
      .then(() => {
        if (!disposed) onCount(counted[0], traced[0].width, traced[0].height)
      })
      .catch(() => {}) // the page was closed while waiting
      .finally(() => {
        counting = false
      })
  }

  function drawTraced(camera, options, time) {
    const { level, samples, denoise } = options
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    view.inverseViewProjection.value.copy(viewProjection).invert()
    view.eye.value.setFromMatrixPosition(camera.matrixWorld)
    const still = viewProjection.equals(view.lastViewProjection.value)

    traced.reverse()
    const frame = (trace.uniforms.frame.value + 1) % 100000
    draw(trace, traced[0], { level, samples, frame })
    const [diffuseMap, specularMap, normalMap, albedoMap] = traced[0].textures
    let light = { diffuseMap, specularMap }

    if (denoise) {
      history.reverse()
      draw(temporal, history[0], {
        ...light,
        normalMap,
        albedoMap,
        lastDiffuse: history[1].textures[0],
        lastSpecular: history[1].textures[1],
        lastNormal: traced[1].textures[2],
        lastAlbedo: traced[1].textures[3],
        // when nothing moves, the picture can keep getting cleaner
        maxHistory: still && time === lastTime ? 256 : 14,
        still,
        restart: options !== lastOptions,
      })
      let source = history[0]
      for (const stride of STRIDES) {
        draw(spatial, blurred[0], {
          diffuseMap: source.textures[0],
          specularMap: source.textures[1],
          specularKeys: specularMap,
          normalMap,
          albedoMap,
          stride,
        })
        source = blurred[0]
        blurred.reverse()
      }
      light = { diffuseMap: source.textures[0], specularMap: source.textures[1] }
    }

    view.lastViewProjection.value.copy(viewProjection)
    view.lastEye.value.copy(view.eye.value)
    draw(finish, picture, { ...light, albedoMap, traced: true })
  }

  return {
    setSize(width, height) {
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)))
      const w = Math.max(1, Math.round(width * scale))
      const h = Math.max(1, Math.round(height * scale))
      for (const target of sized) target.setSize(w, h)
      fxaa.uniforms.resolution.value.set(1 / w, 1 / h)
      lastOptions = null
    },

    // options must be a new object whenever something in it changes
    render(camera, options, time, onCount) {
      const { level, light } = options
      const ball = ballAt(time)
      places[BALL].set(...ball, OBJECTS[BALL].radius)
      meshes[BALL].position.set(...ball)
      if (light !== lastLight) {
        shared.lightHalf.value.set(...LIGHTS[light])
        takeProbe()
        lastLight = light
      }

      if (level === 0) {
        drawShadowMap()
        gl.setRenderTarget(raster)
        gl.render(scene, camera)
        draw(finish, picture, { diffuseMap: raster.texture, traced: false })
      } else {
        drawTraced(camera, options, time)
        if (onCount) updateCount(onCount)
      }
      lastOptions = options
      lastTime = time
      draw(fxaa, null, { tDiffuse: picture.texture })
    },

    dispose() {
      disposed = true
      const materials = [trace, temporal, spatial, finish, count, fxaa, distance]
      for (const item of [...sized, counter, probe, noProbe, shadowMap, ...materials])
        item.dispose()
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      quad.dispose()
    },
  }
}
