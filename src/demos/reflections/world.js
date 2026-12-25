import {
  BackSide,
  BufferAttribute,
  Color,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three'
import { FloatVertexAttributeTexture, MeshBVH, MeshBVHUniformStruct, SAH } from 'three-mesh-bvh'
import { createCity, createHero, HOOK, ROAD } from './city.js'
import { groundFragment, groundVertex, skyShader } from './shaders.js'
import { createAsphalt, createAtlas } from './textures.js'

export const SUN = {
  direction: new Vector3(0.24, 0.68, 0.69).normalize(),
  color: '#ffe0bd',
  power: 3,
}
export const SKY = { color: '#b9cdf0', ground: '#8f7f78', power: 2.3 }

// normal folded into two numbers + place in the picture, so a hit needs few texture reads
function packSurface({ attributes: { normal, uv } }) {
  const packed = new Float32Array(normal.count * 4)
  for (let i = 0; i < normal.count; i++) {
    let [x, y, z] = [normal.getX(i), normal.getY(i), normal.getZ(i)]
    const sum = Math.abs(x) + Math.abs(y) + Math.abs(z)
    x /= sum
    y /= sum
    if (z < 0) {
      ;[x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)]
    }
    packed.set([x, y, uv.getX(i), uv.getY(i)], i * 4)
  }
  return new BufferAttribute(packed, 4)
}

function forRays(geometry) {
  const bvh = new MeshBVHUniformStruct()
  bvh.updateFrom(new MeshBVH(geometry, { strategy: SAH, maxLeafTris: 3 }))
  const surface = new FloatVertexAttributeTexture()
  surface.updateFrom(packSurface(geometry))
  const paint = new FloatVertexAttributeTexture()
  paint.updateFrom(geometry.attributes.paint)
  return { bvh, surface, paint }
}

function paintedMaterial(atlas) {
  const material = new MeshLambertMaterial({ map: atlas })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 paint;\nvarying vec4 vPaint;',
      )
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvPaint = paint;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vPaint;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        diffuseColor.rgb *= vPaint.rgb;
        totalEmissiveRadiance += diffuseColor.rgb * vPaint.a;`,
      )
  }
  return material
}

function roadMaterial(asphalt, road) {
  const material = new MeshLambertMaterial({ map: asphalt })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, road)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', groundVertex)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xyz;',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', groundFragment)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        findWater(vGround.xz);
        diffuseColor.rgb *= mix(1.0, 0.5, dampAmount) * mix(1.0, 0.45, puddleAmount);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if (reflecting > 0.0 && dampAmount > 0.0) {
          vec3 toEye = cameraPosition - vGround;
          float away = length(toEye);
          float grazing = pow(1.0 - toEye.y / away, 3.0);
          float amount = mix(0.02 + 0.3 * grazing, 0.22 + 0.78 * grazing, puddleAmount) * dampAmount;
          vec3 found = reflection(away);
          if (showMissing) outgoingLight = mix(outgoingLight * 0.4, found, puddleAmount);
          else outgoingLight = mix(outgoingLight, found, amount);
        }
        #include <opaque_fragment>`,
      )
  }
  return material
}

const light = ({ color, power }) => new Color(color).multiplyScalar(power)

export function createWorld(labels) {
  const atlas = createAtlas(labels)
  const asphalt = createAsphalt()
  asphalt.repeat.set(4, 48)
  const road = {
    tReflection: { value: null },
    screen: { value: new Vector2(1, 1) },
    reflecting: { value: 0 },
    wetness: { value: 0.6 },
    roughness: { value: 0 },
    zoom: { value: 1 },
    showMissing: { value: false },
  }
  const cityGeometry = createCity()
  const heroGeometry = createHero()
  // building the tree reorders the triangles, so it has to happen before they are drawn
  const cityRays = forRays(cityGeometry)
  const heroRays = forRays(heroGeometry)
  const painted = paintedMaterial(atlas)

  const city = new Mesh(cityGeometry, painted)
  const hero = new Mesh(heroGeometry, painted)
  hero.position.set(...HOOK)
  const ground = new Mesh(new PlaneGeometry(ROAD * 2, 96), roadMaterial(asphalt, road))
  ground.rotation.x = -Math.PI / 2
  ground.position.z = -34
  ground.receiveShadow = true
  for (const mesh of [city, hero]) mesh.castShadow = mesh.receiveShadow = true
  const sky = new Mesh(
    new SphereGeometry(180, 32, 16),
    new ShaderMaterial({
      ...skyShader,
      uniforms: { sunDirection: { value: SUN.direction } },
      side: BackSide,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -1

  const meshes = [sky, ground, city, hero]
  return {
    atlas,
    road,
    hero,
    meshes,
    triangles: (cityGeometry.index.count + heroGeometry.index.count) / 3,
    rays: {
      cityBvh: { value: cityRays.bvh },
      citySurface: { value: cityRays.surface },
      cityPaint: { value: cityRays.paint },
      heroBvh: { value: heroRays.bvh },
      heroSurface: { value: heroRays.surface },
      heroPaint: { value: heroRays.paint },
      heroMatrix: { value: hero.matrixWorld },
      toHero: { value: hero.matrixWorld.clone() },
      atlas: { value: atlas },
      sunDirection: { value: SUN.direction },
      sunColor: { value: light(SUN) },
      skyLight: { value: light(SKY) },
      groundLight: { value: light({ color: SKY.ground, power: SKY.power }) },
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      for (const { bvh, surface, paint } of [cityRays, heroRays]) {
        bvh.dispose()
        surface.dispose()
        paint.dispose()
      }
      atlas.dispose()
      asphalt.dispose()
    },
  }
}
