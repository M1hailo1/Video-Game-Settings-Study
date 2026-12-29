import {
  CubeCamera,
  DirectionalLight,
  Group,
  HalfFloatType,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Quaternion,
  Sphere,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderTarget,
} from 'three'
import { pine } from '../demos/draw-distance/models.js'
import {
  CHIMNEY,
  createBoat,
  createBulbs,
  createCabin,
  createCamp,
  createDock,
  createDog,
  createLantern,
  createTrain,
  createTuft,
  createViaduct,
  DOCK,
  glowing,
  mesh,
  TRAIN_LENGTH,
} from './models.js'
import { createSky, TIMES } from './sky.js'
import { createGround, heightAt, plantGrass, plantTrees, TRACK } from './terrain.js'
import { createTexture, setFilter, TEXTURE_NAMES } from './textures.js'
import { createWater } from './water.js'

// metres where trees change to a simpler version, and where they stop being drawn
const TREE_REACH = [
  [10, 26, 62],
  [18, 45, 105],
  [32, 75, 170],
  [60, 140, 1000],
]
const GRASS_REACH = [6, 13, 22, 40]
const SHADOW_SIZES = [512, 1024, 2048, 4096]
const SHADOW_SOFTNESS = [1, 1.2, 1.6, 2.2]
const SHADOW_HALF = 52

const TRAIN_SPEED = 8.5
const ROUTE = 158
const PUFFS = 64
const PUFF_RATE = 10 // per second
const FIRE = [4, 5]
const UP = new Vector3(0, 1, 0)

const [matrix, position, turn, scale] = [
  new Matrix4(),
  new Vector3(),
  new Quaternion(),
  new Vector3(),
]
function putAt(target, index, x, y, z, size, angle = 0) {
  position.set(x, y, z)
  turn.setFromAxisAngle(UP, angle)
  scale.setScalar(size)
  target.setMatrixAt(index, matrix.compose(position, turn, scale))
}

function instances(geometry, material, count, shadows) {
  const many = new InstancedMesh(geometry, material, count)
  many.castShadow = shadows
  many.receiveShadow = true
  many.frustumCulled = false
  many.boundingSphere = new Sphere(undefined, 1e4) // for drawShadows
  many.count = 0
  return many
}

// only the light that comes from everywhere gets darker, the sun stays as bright as it was
function receiveOcclusion(material, shared) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D tOcclusion;\nuniform vec2 occlusionSize;',
      )
      .replace(
        '#include <aomap_fragment>',
        `reflectedLight.indirectDiffuse *=
          texture2D(tOcclusion, gl_FragCoord.xy / occlusionSize).r;`,
      )
  }
}

// Everything in the scene, without React: the comparison needs two copies that move together,
// so what moves depends only on the time passed to update()
export function createWorld(occlusion) {
  const group = new Group()
  const materials = Object.fromEntries(
    TEXTURE_NAMES.map((name) => [
      name,
      new MeshStandardMaterial({ roughness: 0.85, vertexColors: name === 'ground' }),
    ]),
  )
  const lights = {
    window: glowing('#ffb45e', 2),
    train: glowing('#ffc06a', 2.4),
    headlamp: glowing('#ffe6b0', 14),
    lantern: glowing('#ffb04a', 7),
    bulbs: ['#ff5a4a', '#ffc04a', '#58d67c', '#4aa8ff'].map((color) => glowing(color, 3)),
  }
  const flame = glowing('#ff7a1e', 6)

  const ground = mesh(createGround(), materials.ground)
  const sky = createSky()
  const lake = createWater()
  const train = createTrain(lights.train, lights.headlamp)
  const cabin = createCabin(materials.logs, materials.roof, materials.stone, lights.window)
  cabin.position.set(-10.3, heightAt(-10.3, 3) - 0.1, 3)
  cabin.rotation.y = -0.12
  const { camp, flames } = createCamp(flame)
  camp.position.set(FIRE[0], heightAt(...FIRE), FIRE[1])
  const { dog, body } = createDog()
  dog.position.set(1.9, heightAt(1.9, 5.7) - 0.02, 5.7)
  dog.rotation.y = 0.35
  const boat = createBoat()
  boat.position.set(3.4, 0.05, -7.5)
  const lanterns = [
    [DOCK.x - 1.35, DOCK.y, DOCK.to - 0.6, Math.PI],
    [DOCK.x + 1.3, DOCK.y, DOCK.from - 1.6, 0],
  ].map(([x, y, z, angle]) => {
    const lantern = createLantern(lights.lantern)
    lantern.position.set(x, y, z)
    lantern.rotation.y = angle
    return lantern
  })
  group.add(
    sky,
    ground,
    lake.water,
    createViaduct(materials.stone),
    train,
    cabin,
    camp,
    dog,
    boat,
    createDock(materials.dock),
    createBulbs(lights.bulbs),
    ...lanterns,
  )

  const trees = plantTrees()
  const leaves = new MeshLambertMaterial({ vertexColors: true })
  const versions = [pine(8, 22, 8), pine(5, 9, 5), pine(2, 6, 0)].map((geometry, i) =>
    instances(geometry, leaves, trees.length, i < 2),
  )
  const tufts = plantGrass()
  const grass = instances(
    createTuft(),
    new MeshLambertMaterial({ vertexColors: true, side: 2 }),
    tufts.length,
    false,
  )
  const smoke = new MeshLambertMaterial({ color: '#d8d4d0' })
  const steam = instances(new IcosahedronGeometry(1, 2), smoke, PUFFS, false)
  steam.count = PUFFS
  group.add(...versions, grass, steam)

  const hemisphere = new HemisphereLight()
  const sun = new DirectionalLight()
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -SHADOW_HALF,
    right: SHADOW_HALF,
    top: SHADOW_HALF,
    bottom: -SHADOW_HALF,
    near: 1,
    far: 260,
  })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.06
  sun.target.position.set(0, 0, -18)
  const fire = new PointLight('#ff8436', 26, 22, 1.7)
  fire.position.set(FIRE[0], camp.position.y + 0.9, FIRE[1])
  const porch = new PointLight('#ffb765', 10, 14, 1.8)
  porch.position.set(-5.4, 2.6, 3)
  const lamp = new PointLight('#ffb04a', 6, 12, 1.8)
  lamp.position.set(DOCK.x - 1.8, DOCK.y + 1.9, DOCK.to - 0.6)
  group.add(hemisphere, sun, sun.target, fire, porch, lamp)

  group.traverse(({ material }) => {
    if (material?.isMeshStandardMaterial || material?.isMeshLambertMaterial) {
      receiveOcclusion(material, occlusion)
    }
  })

  const surroundings = new CubeCamera(
    0.5,
    900,
    new WebGLCubeRenderTarget(256, { type: HalfFloatType }),
  )
  surroundings.position.set(0, 1.5, -20)
  lake.water.material.uniforms.cubemap.value = surroundings.renderTarget.texture

  const nowhere = new PerspectiveCamera(1, 1, 0.1, 1)
  nowhere.position.y = 1e7
  const nothing = new WebGLRenderTarget(1, 1)
  const plants = [...versions, grass, steam]

  const state = { time: TIMES.sunset, draw: 3, eye: new Vector3(1e5, 0, 0), cubemapOld: true }

  // each tree goes to the version for its distance, or to none
  function sortPlants(eye) {
    const reach = TREE_REACH[state.draw]
    versions.forEach((version) => (version.count = 0))
    for (const { x, y, z, size, turn: angle } of trees) {
      const far = Math.hypot(x - eye.x, z - eye.z)
      const index = reach.findIndex((limit) => far < limit)
      if (index < 0) continue
      const version = versions[index]
      putAt(version, version.count++, x, y, z, size, angle)
    }
    grass.count = 0
    for (const { x, y, z, size, turn: angle } of tufts) {
      const far = Math.hypot(x - eye.x, z - eye.z)
      if (far < GRASS_REACH[state.draw]) putAt(grass, grass.count++, x, y, z, size, angle)
    }
    for (const many of [...versions, grass]) many.instanceMatrix.needsUpdate = true
  }

  function moveTrain(time) {
    const route = (at) => ((((at * TRAIN_SPEED + 62) % ROUTE) + ROUTE) % ROUTE) - ROUTE / 2 + 8
    train.position.x = route(time)
    train.visible = train.position.x > -66 && train.position.x < 66 + TRAIN_LENGTH
    for (let i = 0; i < PUFFS; i++) {
      // every puff keeps the place where it left the chimney
      const age = (time * PUFF_RATE + i) % PUFFS
      const born = route(time - age / PUFF_RATE)
      const out = Math.abs(born + CHIMNEY[0]) < 47
      const t = age / PUFFS
      const size = out ? (0.4 + t * 1.5) * Math.sqrt(1 - t) * (0.75 + 0.35 * Math.sin(i * 5.3)) : 0
      const wobble = Math.sin(i * 12.9)
      putAt(
        steam,
        i,
        born + CHIMNEY[0] - t * 1.5 + wobble * (0.2 + t),
        TRACK.y + CHIMNEY[1] + t * 6 + wobble * 0.25,
        TRACK.z + Math.cos(i * 7.7) * t * 1.6,
        size,
      )
    }
    steam.instanceMatrix.needsUpdate = true
  }

  return {
    group,
    sky,
    sun,
    fire,
    water: lake.water,
    drawMirror: lake.drawMirror,
    resizeMirror: lake.resizeMirror,
    getTime: () => state.time,

    // three.js draws the shadow map in the middle of a render. A camera that sees nothing leaves only
    // the shadow map, so it can be timed alone
    drawShadows(gl, scene) {
      plants.forEach((many) => (many.frustumCulled = true))
      gl.setRenderTarget(nothing)
      gl.render(scene, nowhere)
      plants.forEach((many) => (many.frustumCulled = false))
    },

    update(time, eye) {
      moveTrain(time)
      const flicker = 1 + 0.16 * Math.sin(time * 11) + 0.1 * Math.sin(time * 23.7 + 1)
      fire.intensity = 26 * flicker * state.time.lamps
      flames.forEach((cone, i) => {
        cone.scale.set(1, 0.8 + 0.3 * Math.sin(time * (9 + i * 2.3) + i * 2), 1)
        cone.rotation.y = time * (1.5 + i * 0.3)
        cone.rotation.x = 0.12 * Math.sin(time * 7 + i)
      })
      body.scale.y = 1 + 0.03 * Math.sin(time * 1.8)
      boat.position.y = 0.05 + 0.03 * Math.sin(time * 1.1)
      boat.rotation.set(0.03 * Math.sin(time * 0.9), 1.9, 0.02 * Math.sin(time * 1.3))
      lake.water.material.uniforms.time.value = time
      if (state.eye.distanceTo(eye) > 1.5) {
        state.eye.copy(eye)
        sortPlants(eye)
      }
    },

    setTime(name) {
      const time = TIMES[name]
      state.time = time
      state.cubemapOld = true
      const { uniforms } = sky.material
      const water = lake.water.material.uniforms
      for (const target of [uniforms, water]) {
        target.skyTop.value.copy(time.top)
        target.skyMiddle.value.copy(time.middle)
        target.skyLow.value.copy(time.low)
        target.sunColor.value.copy(time.sunColor)
        target.sunDirection.value.copy(time.sun)
      }
      water.waterColor.value.copy(time.water)
      water.sunStrength.value = time.sunLight
      uniforms.cloudColor.value.copy(time.cloud)
      uniforms.disc.value = time.disc
      uniforms.discSize.value = time.size
      uniforms.stars.value = time.stars
      sun.color.copy(time.sunColor)
      sun.intensity = time.sunLight
      sun.position.copy(sun.target.position).addScaledVector(time.sun, 130)
      hemisphere.color.copy(time.above)
      hemisphere.groundColor.copy(time.below)
      hemisphere.intensity = time.skyLight
      porch.intensity = 10 * time.lamps
      lamp.intensity = 6 * time.lamps
    },

    setTextures(quality, filter) {
      for (const name of TEXTURE_NAMES) {
        const material = materials[name]
        material.map?.dispose()
        const first = !material.map
        material.map = createTexture(name, quality, filter)
        if (first) material.needsUpdate = true
      }
      state.cubemapOld = true
    },
    setFilter(level) {
      for (const name of TEXTURE_NAMES) setFilter(materials[name].map, level)
    },
    setShadows(level) {
      const { shadow } = sun
      shadow.mapSize.setScalar(SHADOW_SIZES[level])
      shadow.radius = SHADOW_SOFTNESS[level]
      shadow.map?.dispose()
      shadow.map = null
    },
    setDrawDistance(level) {
      state.draw = level
      state.eye.set(1e5, 0, 0)
    },

    // photographed once, like in games, so the train is never in it
    photographSurroundings(gl, scene) {
      if (!state.cubemapOld) return
      state.cubemapOld = false
      const shown = [train.visible, steam.visible]
      train.visible = steam.visible = lake.water.visible = false
      surroundings.update(gl, scene)
      ;[train.visible, steam.visible] = shown
      lake.water.visible = true
    },

    dispose() {
      group.traverse((object) => {
        object.geometry?.dispose()
        object.material?.dispose()
        if (object.isInstancedMesh) object.dispose()
      })
      TEXTURE_NAMES.forEach((name) => materials[name].map?.dispose())
      sun.shadow.map?.dispose()
      lake.water.dispose()
      surroundings.renderTarget.dispose()
      nothing.dispose()
    },
  }
}
