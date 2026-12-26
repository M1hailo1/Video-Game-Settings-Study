import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Fog,
  Frustum,
  Group,
  HalfFloatType,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  CylinderGeometry,
  LatheGeometry,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import { bone, box, join } from '../volumetrics/shapes.js'
import { choose, createBuckets, levelAt, TERRAIN_STEPS } from './lod.js'
import { createModels, TREE, trianglesIn } from './models.js'
import {
  copyDepthMaterial,
  copyMaterial,
  groundMaterial,
  HAZE,
  skyMaterial,
  SUN,
  waterMaterial,
} from './shaders.js'
import { grainTexture, groundTexture, wickerTexture } from './textures.js'
import { CELLS, CHUNK, CHUNKS, HALF, KINDS, riverX, SIZE, SPACING } from './valley.js'

const CASTS = 3 // the flat pictures of trees don't throw shadows

// models and ground pieces are only shapes, so both halves of the comparison can use the same ones
let models = null
const pieces = new Map()

function groundPiece({ point }, column, row, level) {
  const key = `${column} ${row} ${level}`
  if (pieces.has(key)) return pieces.get(key)
  const step = 2 ** level
  const count = CELLS / step
  const side = count + 3 // one extra ring that hangs down and hides gaps between pieces
  const position = new Float32Array(side * side * 3)
  const normal = new Float32Array(side * side * 3)
  const uv = new Float32Array(side * side * 2)
  const slope = new Vector3()
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const at = j * side + i
      const [u, v] = [i - 1, j - 1].map((value) => Math.max(0, Math.min(count, value)) * step)
      const [gx, gz] = [column * CELLS + u, row * CELLS + v]
      const edge = i === 0 || j === 0 || i === side - 1 || j === side - 1
      const [x, z] = [gx * SPACING - HALF, gz * SPACING - HALF]
      position.set([x, point(gx, gz) - (edge ? 6 * step : 0), z], at * 3)
      slope
        .set(
          point(gx - 1, gz) - point(gx + 1, gz),
          2 * SPACING,
          point(gx, gz - 1) - point(gx, gz + 1),
        )
        .normalize()
      normal.set(slope.toArray(), at * 3)
      uv.set([(x + HALF) / SIZE, (z + HALF) / SIZE], at * 2)
    }
  }
  const index = []
  for (let j = 0; j < side - 1; j++) {
    for (let i = 0; i < side - 1; i++) {
      const a = j * side + i
      index.push(a, a + side, a + 1, a + 1, a + side, a + side + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(position, 3))
  geometry.setAttribute('normal', new BufferAttribute(normal, 3))
  geometry.setAttribute('uv', new BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeBoundingSphere()
  pieces.set(key, geometry)
  return geometry
}

// photographs the finest tree from the side, the far trees are just this picture
function createPictures(gl) {
  const material = new MeshLambertMaterial({ vertexColors: true })
  const lights = new Group()
  const lamp = new DirectionalLight('#fff', 1.7)
  lamp.position.set(12, 20, 14)
  lights.add(lamp, new HemisphereLight('#fff', '#667', 1.7))
  const before = {
    target: gl.getRenderTarget(),
    color: gl.getClearColor(new Color()),
    alpha: gl.getClearAlpha(),
  }
  const pictures = Object.fromEntries(
    Object.entries(TREE).map(([kind, { width, height }]) => {
      const target = new WebGLRenderTarget(Math.round((256 * width) / height), 256, {
        type: HalfFloatType,
        generateMipmaps: true,
        minFilter: LinearMipmapLinearFilter,
        samples: 4,
      })
      const camera = new OrthographicCamera(-width / 2, width / 2, height, 0, 0.1, 40)
      camera.position.z = 20
      const tree = new Mesh(models[kind][0], material)
      const group = new Group().add(tree, lights)
      gl.setRenderTarget(target)
      gl.setClearColor(kind === 'pine' ? '#33543a' : '#66803a', 0)
      gl.clear()
      gl.render(group, camera)
      return [kind, target]
    }),
  )
  gl.setRenderTarget(before.target)
  gl.setClearColor(before.color, before.alpha)
  material.dispose()
  return pictures
}

function createCopies(valley, uniforms, pictures) {
  const buckets = createBuckets(valley)
  const depth = copyDepthMaterial()
  const meshes = KINDS.flatMap((kind) =>
    models[kind].map((model, level) => {
      const { spot, look } = buckets[kind][level]
      const geometry = new InstancedBufferGeometry()
      geometry.index = model.index
      Object.entries(model.attributes).forEach(([name, attribute]) =>
        geometry.setAttribute(name, attribute),
      )
      geometry.setAttribute(
        'spot',
        new InstancedBufferAttribute(spot, 4).setUsage(DynamicDrawUsage),
      )
      geometry.setAttribute(
        'look',
        new InstancedBufferAttribute(look, 3).setUsage(DynamicDrawUsage),
      )
      const picture = level === CASTS ? pictures[kind]?.texture : null
      const mesh = new Mesh(geometry, copyMaterial(level, uniforms, picture))
      mesh.frustumCulled = false // already done one by one in lod.js
      mesh.castShadow = level < CASTS
      mesh.receiveShadow = !picture
      mesh.customDepthMaterial = depth
      mesh.userData = { kind, level, triangles: trianglesIn(model) }
      return mesh
    }),
  )
  return { buckets, meshes, depth }
}

function createGround(valley, uniforms) {
  const map = groundTexture(valley)
  const grain = grainTexture()
  const materials = [0, 1, 2, 3].map((level) => groundMaterial(level, uniforms, map, grain))
  const meshes = []
  for (let row = 0; row < CHUNKS; row++) {
    for (let column = 0; column < CHUNKS; column++) {
      const mesh = new Mesh(groundPiece(valley, column, row, 3), materials[3])
      mesh.receiveShadow = true
      mesh.userData = { column, row, level: 3 }
      meshes.push(mesh)
    }
  }
  return { meshes, materials, textures: [map, grain] }
}

const STRIPES = ['#d9483b', '#f2e3c2', '#e9a43a']
const ENVELOPE = [
  [0.9, 0],
  [2.6, 2.4],
  [5.2, 6.2],
  [6.6, 10],
  [6.4, 13],
  [4.6, 15.8],
  [2, 17.2],
  [0.01, 17.6],
]

function envelope(colors) {
  const geometry = new LatheGeometry(
    ENVELOPE.map(([x, y]) => new Vector2(x, y)),
    48,
  ).toNonIndexed()
  const { position } = geometry.attributes
  const shade = new Float32Array(position.count * 3)
  const color = new Color()
  for (let i = 0; i < position.count; i += 3) {
    const [x, z] = [0, 1, 2].reduce(
      ([a, b], k) => [a + position.getX(i + k), b + position.getZ(i + k)],
      [0, 0],
    )
    const stripe = Math.floor(((Math.atan2(z, x) / Math.PI + 1) / 2) * 24)
    color.set(colors[stripe % colors.length])
    for (let k = 0; k < 3; k++) shade.set(color.toArray(), (i + k) * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(shade, 3))
  return geometry
}

const RIM = -0.78
const basketShape = () =>
  join([
    new CylinderGeometry(0.98, 0.86, 1, 48, 1, true).translate(0, RIM - 0.5, 0),
    new CylinderGeometry(0.93, 0.81, 1, 48, 1, true).scale(-1, 1, 1).translate(0, RIM - 0.5, 0),
    box([1.4, 0.05, 1.4], [0, RIM - 1, 0]),
  ])

const rimShape = () =>
  new TorusGeometry(0.955, 0.042, 12, 72).rotateX(Math.PI / 2).translate(0, RIM, 0)

const ropeShape = () =>
  join(
    [0.6, 2.2, 3.8, 5.3].flatMap((angle) => {
      const at = (radius, y) => [Math.cos(angle) * radius, y, Math.sin(angle) * radius]
      return [
        ...bone(at(0.95, RIM), at(0.5, 1.6), 0.007),
        ...bone(at(0.5, 1.6), at(0.9, 3.4), 0.007),
      ]
    }),
  )

function createBalloons() {
  const striped = new MeshLambertMaterial({ vertexColors: true, side: 2 })
  const weave = wickerTexture()
  weave.repeat.set(12, 2)
  const wicker = new MeshLambertMaterial({ map: weave, side: 2 })
  const leather = new MeshLambertMaterial({ color: '#6b3f22' })
  const rope = new MeshLambertMaterial({ color: '#4a3b2c' })
  const shapes = {
    basket: basketShape(),
    rim: rimShape(),
    ropes: ropeShape(),
    own: envelope(STRIPES),
  }
  const build = (skin) => {
    const group = new Group()
    const top = new Mesh(skin, striped)
    top.position.y = 3.3
    group.add(
      top,
      new Mesh(shapes.basket, wicker),
      new Mesh(shapes.rim, leather),
      new Mesh(shapes.ropes, rope),
    )
    return group
  }
  const others = [
    { colors: ['#2f6f8f', '#f0e6cf'], at: [-140, 165, -210] },
    { colors: ['#6b4a8c', '#e9b949', '#6b4a8c'], at: [120, 130, 60] },
    { colors: ['#3d8b62', '#f4efe0', '#d9643a'], at: [-60, 190, 250] },
  ].map(({ colors, at }, i) => {
    shapes[`other${i}`] = envelope(colors)
    const balloon = build(shapes[`other${i}`])
    balloon.position.set(...at)
    balloon.userData.at = at
    return balloon
  })
  return {
    own: build(shapes.own),
    others,
    owned: [striped, wicker, leather, weave, rope, ...Object.values(shapes)],
  }
}

function createBridge({ heightAt }) {
  const z = -30
  const x = riverX(z)
  const y = Math.max(heightAt(x - 34, z), heightAt(x + 34, z)) + 0.4
  const piers = [-22, 0, 22].map((at) => box([3, y + 7, 7], [x + at, (y - 7) / 2, z]))
  const rails = [-3.6, 3.6].map((at) => box([84, 1.2, 0.5], [x, y + 0.7, z + at]))
  const geometry = join([...piers, ...rails, box([84, 1, 7.4], [x, y, z])])
  return new Mesh(geometry, new MeshLambertMaterial({ color: '#a59c89' }))
}

const matrix = new Matrix4()
const frustum = new Frustum()

export function createScene(gl, valley) {
  models ??= createModels()
  const uniforms = { view: { value: 0 } }
  const pictures = createPictures(gl)
  const copies = createCopies(valley, uniforms, pictures)
  const ground = createGround(valley, uniforms)
  const balloons = createBalloons()
  const bridge = createBridge(valley)
  bridge.castShadow = bridge.receiveShadow = true

  const clock = { value: 0 }
  const water = new Mesh(new PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2), waterMaterial(clock))
  const sky = new Mesh(new SphereGeometry(3800, 32, 20), skyMaterial())
  sky.renderOrder = -1
  const sun = new DirectionalLight('#ffe2b5', 3.3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.4
  sun.shadow.bias = -0.0008
  Object.assign(sun.shadow.camera, {
    left: -260,
    right: 260,
    top: 260,
    bottom: -260,
    near: 10,
    far: 1400,
  })

  const group = new Group()
  group.add(sky, water, bridge, sun, sun.target, new HemisphereLight('#b9d4f0', '#6b6a48', 1.25))
  group.add(...ground.meshes, ...copies.meshes, balloons.own, ...balloons.others)
  const fog = new Fog(HAZE, 400, 5200)

  function updateGround(eye, detail) {
    let triangles = 0
    for (const mesh of ground.meshes) {
      const { column, row, level } = mesh.userData
      const [x, z] = [(column + 0.5) * CHUNK - HALF, (row + 0.5) * CHUNK - HALF]
      const far = Math.max(0, Math.hypot(x - eye[0], z - eye[2]) - CHUNK * 0.6)
      const wanted = levelAt(TERRAIN_STEPS, far, detail)
      if (wanted !== level) {
        mesh.userData.level = wanted
        mesh.geometry = groundPiece(valley, column, row, wanted)
        mesh.material = ground.materials[wanted]
      }
      if (frustum.intersectsObject(mesh)) triangles += trianglesIn(mesh.geometry)
    }
    return triangles
  }

  // returns how much was drawn, for the numbers in the panel
  function update({ eye, camera, distance, detail, smoothing, view, time }) {
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(matrix)
    const planes = frustum.planes
      .slice(0, 4)
      .map(({ normal, constant }) => [...normal.toArray(), constant])
    const blend = smoothing !== 'none'
    const { drawn, versions } = choose(valley, copies.buckets, {
      eye,
      planes,
      distance,
      detail,
      blend,
    })

    let triangles = updateGround(eye, detail)
    let without = ground.meshes.reduce(
      (sum, mesh) => sum + (frustum.intersectsObject(mesh) ? CELLS * CELLS * 2 : 0),
      0,
    )
    for (const mesh of copies.meshes) {
      const { kind, level } = mesh.userData
      const { count } = copies.buckets[kind][level]
      mesh.visible = count > 0
      mesh.geometry.instanceCount = count
      triangles += count * mesh.userData.triangles
      if (level === 0) without += versions[kind] * mesh.userData.triangles
      for (const [name, size] of [
        ['spot', 4],
        ['look', 3],
      ]) {
        const attribute = mesh.geometry.attributes[name]
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0, count * size)
        attribute.needsUpdate = count > 0
      }
      mesh.material.wireframe = view === 'mesh'
    }
    for (const material of ground.materials) material.wireframe = view === 'mesh'
    uniforms.view.value = view === 'picture' ? 0 : 1

    const foggy = smoothing === 'fog'
    fog.near = foggy ? distance * 0.35 : 400
    fog.far = foggy ? distance * 0.95 : 5200
    sky.material.uniforms.plain.value = foggy ? 1 : 0
    sky.material.uniforms.time.value = time
    clock.value = time
    sky.position.set(...eye)

    balloons.own.position.set(...eye)
    balloons.own.rotation.set(Math.sin(time * 0.5) * 0.012, 0, Math.cos(time * 0.43) * 0.012)
    balloons.others.forEach((balloon, i) => {
      balloon.position.y = balloon.userData.at[1] + Math.sin(time * 0.2 + i * 2) * 5
    })

    // shadows only follow the part of the valley in front of the camera, one texel at a time
    const ahead = camera.getWorldDirection(new Vector3())
    const flat = Math.hypot(ahead.x, ahead.z) || 1
    const snap = (value) => Math.round(value / 8) * 8
    const spot = [snap(eye[0] + (ahead.x / flat) * 190), 20, snap(eye[2] + (ahead.z / flat) * 190)]
    sun.target.position.set(...spot)
    sun.position.set(...SUN.map((value, i) => spot[i] + value * 700))
    return { drawn, triangles, without }
  }

  function dispose() {
    Object.values(pictures).forEach((target) => target.dispose())
    copies.meshes.forEach((mesh) => {
      mesh.geometry.dispose()
      mesh.material.dispose()
    })
    copies.depth.dispose()
    ;[...ground.materials, ...ground.textures, ...pieces.values(), ...balloons.owned].forEach(
      (item) => item.dispose(),
    )
    for (const mesh of [water, sky, bridge]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    sun.dispose()
  }

  return { group, fog, update, dispose }
}
