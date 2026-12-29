import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three'
import { createRandom } from '../difficulty/fight.js'
import { ball, box, join, paint, place, rod } from '../volumetrics/shapes.js'
import { FIGHTERS, SLAMS } from './choreography.js'

const range = (count, make) => Array.from({ length: count }, (_, i) => make(i))

export const CENTRE = [5, 0, 3.4]
export const MOON = new Vector3(-0.34, 0.36, -1).normalize()
export const HAZE = '#31425f'

const TUFTS = 17000
const FIELD = 25
const BLADES = 5

// one tuft; every blade is two quads and a tip, darker at the root
function createTuft(random) {
  const positions = []
  const colors = []
  const normals = []
  const [root, tip] = [new Color('#1c2a26'), new Color('#b9c3ae')]
  const color = new Color()
  for (let i = 0; i < BLADES; i++) {
    const angle = (i / BLADES) * Math.PI * 2 + random()
    const [ox, oz] = [Math.cos(angle) * 0.09 * random(), Math.sin(angle) * 0.09 * random()]
    const tall = 0.7 + random() * 0.5
    const bend = 0.12 + random() * 0.24
    const at = (t, side) => {
      const wide = 0.016 * (1 - t) * side
      const out = bend * t * t
      return [
        ox + Math.cos(angle) * out - Math.sin(angle) * wide,
        tall * t,
        oz + Math.sin(angle) * out + Math.cos(angle) * wide,
      ]
    }
    const push = (t, side) => {
      positions.push(...at(t, side))
      normals.push(0, 1, 0)
      color.lerpColors(root, tip, t ** 1.5).toArray(colors, colors.length)
    }
    const quad = (from, to) => {
      push(from, -1)
      push(from, 1)
      push(to, 1)
      push(from, -1)
      push(to, 1)
      push(to, -1)
    }
    quad(0, 0.5)
    push(0.5, -1)
    push(0.5, 1)
    push(1, 0)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  return geometry
}

export function createGrass() {
  const random = createRandom(17)
  const uniforms = {
    time: { value: 0 },
    warrior: { value: new Vector3() },
    boss: { value: new Vector3() },
    // x and z of the last blow to the ground, and its age
    blow: { value: new Vector3(0, 0, 9) },
  }
  const material = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    side: DoubleSide,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        uniform float time;
        uniform vec3 warrior;
        uniform vec3 boss;
        uniform vec3 blow;
        vec2 away(vec2 from, vec2 to, float reach) {
          vec2 gap = to - from;
          float far = length(gap) + 0.001;
          return gap / far * max(0.0, 1.0 - far / reach);
        }`,
      )
      // the tufts are bent in world space, after they are placed
      .replace(
        '#include <project_vertex>',
        /* glsl */ `
        vec4 placed = instanceMatrix * vec4(transformed, 1.0);
        vec2 rootAt = instanceMatrix[3].xz;
        float up = placed.y;
        float gust = sin(rootAt.x * 0.35 + rootAt.y * 0.22 + time * 1.5) + 0.5 * sin(rootAt.x * 1.3 - time * 2.7);
        vec2 lean = vec2(0.16, 0.05) * (0.7 + gust * 0.5) * up;
        lean += away(warrior.xz, rootAt, 0.9) * warrior.y * up * 1.3;
        lean += away(boss.xz, rootAt, 1.7) * boss.y * up * 1.5;
        float ring = distance(rootAt, blow.xy) - blow.z * 14.0;
        lean += normalize(rootAt - blow.xy + 0.001) * exp(-ring * ring * 0.7) * max(0.0, 1.0 - blow.z * 1.4) * up * 1.8;
        placed.xz += lean;
        placed.y -= dot(lean, lean) * 0.5 / max(up, 0.05);
        vec4 mvPosition = modelViewMatrix * placed;
        gl_Position = projectionMatrix * mvPosition;`,
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;',
    )
  }
  const geometry = createTuft(random)
  const mesh = new InstancedMesh(geometry, material, TUFTS)
  const matrix = new Matrix4()
  const turn = new Quaternion()
  const up = new Vector3(0, 1, 0)
  const color = new Color()
  for (let i = 0; i < TUFTS; i++) {
    const reach = FIELD * Math.sqrt(random())
    const angle = random() * Math.PI * 2
    const [x, z] = [Math.cos(angle) * reach, Math.sin(angle) * reach]
    // the fight has already trampled the middle
    const wild = Math.min(1, Math.max(0, (reach - 6.5) / 4.5))
    const tall = 0.2 + 0.1 * random() + wild * (0.5 + 0.35 * random())
    matrix.compose(
      new Vector3(CENTRE[0] + x, 0, CENTRE[2] + z),
      turn.setFromAxisAngle(up, random() * 6.3),
      new Vector3(0.8 + wild * 0.5, tall, 0.8 + wild * 0.5),
    )
    mesh.setMatrixAt(i, matrix)
    const patch = Math.sin(x * 0.45 + 1) * Math.cos(z * 0.38) * 0.5 + 0.5
    mesh.setColorAt(i, color.set('#8fa59a').lerp(new Color('#d6c9a0'), patch * 0.8))
  }
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  return { mesh, uniforms, dispose: () => [geometry, material, mesh].forEach((x) => x.dispose()) }
}

export function moveGrass(uniforms, time, clock) {
  uniforms.time.value = clock
  for (const name of ['warrior', 'boss']) {
    const [x, z] = FIGHTERS[name].place(time)
    // y says how much of the weight is on the ground
    uniforms[name].value.set(x, Math.max(0, 1 - FIGHTERS[name].up(time) * 2), z)
  }
}
export const slamAt = (time) => SLAMS.findLast((at) => at <= time)

function lantern(x, z, turn) {
  const at = (geometry) => place(geometry, [x, 0, z], [0, turn, 0])
  return {
    stone: [
      box([0.62, 0.16, 0.62], [0, 0.08, 0]),
      place(new CylinderGeometry(0.13, 0.18, 0.95, 8), [0, 0.6, 0]),
      box([0.56, 0.12, 0.56], [0, 1.12, 0]),
      ...[-1, 1].flatMap((a) =>
        [-1, 1].map((b) => box([0.08, 0.36, 0.08], [a * 0.18, 1.35, b * 0.18])),
      ),
      place(new ConeGeometry(0.58, 0.34, 4), [0, 1.7, 0], [0, Math.PI / 4, 0]),
      ball(0.09, [0, 1.92, 0]),
    ].map(at),
    light: at(box([0.28, 0.3, 0.28], [0, 1.35, 0])),
  }
}

export const LANTERNS = [
  [1.4, -8.6, 0.2],
  [9.2, -8.8, -0.2],
  [-7.5, 9.5, 0.9],
  [17.5, 8.8, -0.8],
]

function pagoda([x, z], size) {
  const floors = range(5, (i) => i)
  const at = (geometry) => place(geometry, [x, 0, z], [0, 0.35, 0], [size, size, size])
  const width = (i) => 7 - i * 0.95
  const base = (i) => 1 + i * 3.1
  return {
    walls: floors.map((i) =>
      at(box([width(i) * 0.66, 2.3, width(i) * 0.66], [0, base(i) + 1.1, 0])),
    ),
    posts: [
      at(box([8.6, 1, 8.6], [0, 0.5, 0])),
      ...floors.flatMap((i) =>
        range(4, (j) => {
          const [a, b] = [j % 2 ? 1 : -1, j > 1 ? 1 : -1]
          const half = width(i) * 0.34
          return at(box([0.22, 2.4, 0.22], [a * half, base(i) + 1.1, b * half]))
        }),
      ),
    ],
    roofs: [
      ...floors.flatMap((i) => [
        at(
          place(
            new CylinderGeometry(width(i) * 0.36, width(i) * 0.86, 0.95, 4),
            [0, base(i) + 2.65, 0],
            [0, Math.PI / 4, 0],
          ),
        ),
        // the corners turn up
        ...range(4, (j) => {
          const angle = Math.PI / 4 + (j * Math.PI) / 2
          const reach = width(i) * 0.86
          return at(
            place(
              new ConeGeometry(0.2, 1, 4),
              [Math.cos(angle) * reach, base(i) + 2.42, Math.sin(angle) * reach],
              [0, -angle, -1.1],
            ),
          )
        }),
      ]),
      at(rod([0, 16, 0], [0, 21, 0], 0.09, 6)),
      ...range(5, (i) =>
        at(
          place(new CylinderGeometry(0.42 - i * 0.05, 0.42 - i * 0.05, 0.08, 12), [
            0,
            17 + i * 0.7,
            0,
          ]),
        ),
      ),
    ],
    windows: floors.flatMap((i) =>
      range(4, (j) => {
        const angle = (j * Math.PI) / 2
        const half = width(i) * 0.335
        return at(
          place(
            new PlaneGeometry(width(i) * 0.24, 1.1),
            [Math.sin(angle) * half, base(i) + 1.15, Math.cos(angle) * half],
            [0, angle, 0],
          ),
        )
      }),
    ),
  }
}

function torii([x, z]) {
  const at = (geometry) => geometry.translate(x, 0, z)
  return {
    red: [
      ...[-1, 1].map((s) => at(rod([s * 2.75, 0, 0], [s * 2.45, 5.2, 0], 0.22, 14))),
      at(box([6.7, 0.32, 0.3], [0, 4.1, 0])),
      at(box([7.2, 0.34, 0.42], [0, 5.2, 0])),
      at(box([0.3, 0.8, 0.22], [0, 4.65, 0])),
    ],
    dark: [
      ...range(9, (i) => {
        const t = (i - 4) / 4
        return at(box([0.98, 0.2, 0.62], [t * 3.72, 5.48 + 0.3 * t * t, 0], [0, 0, 0.17 * t]))
      }),
      ...[-1, 1].map((s) =>
        at(place(new CylinderGeometry(0.32, 0.36, 0.4, 14), [s * 2.75, 0.2, 0])),
      ),
    ],
    rope: [
      ...range(12, (i) => {
        const at0 = (j) => [(j / 12 - 0.5) * 5, 3.75 - 0.34 * (1 - (j / 6 - 1) ** 2), 0]
        return at(rod(at0(i), at0(i + 1), 0.075, 8))
      }),
      ...[-1.5, -0.5, 0.5, 1.5].map((s) =>
        at(box([0.2, 0.5, 0.02], [s, 3.15, 0], [0, 0, 0.06 * s])),
      ),
    ],
  }
}

function tree([x, z], size, random) {
  const top = (angle, reach, y) => [
    x + Math.cos(angle) * reach * size,
    y * size,
    z + Math.sin(angle) * reach * size,
  ]
  const crook = [x + 0.35 * size, 1.5 * size, z]
  const branches = range(6, (i) => top(i * 1.05 + 0.4, 1.2 + (i % 3) * 0.5, 2.9 + (i % 2) * 0.7))
  return {
    wood: [
      rod([x, 0, z], crook, 0.24 * size, 9),
      ...branches.map((end) => rod(crook, end, 0.09 * size, 6)),
    ],
    // the normals point out of the crown, so it is shaded as one round thing
    leaves: branches.flatMap((end) =>
      range(420, () => {
        const out = new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize()
        const reach = (0.5 + 0.5 * random()) * size
        const leaf = new CircleGeometry(0.095 * size, 4).scale(1, 0.55, 1)
        place(
          leaf,
          [
            end[0] + out.x * reach * 1.25,
            end[1] + out.y * reach * 0.6 + 0.2 * size,
            end[2] + out.z * reach * 1.25,
          ],
          [random() * 6, random() * 6, random() * 6],
        )
        const { normal } = leaf.attributes
        for (let i = 0; i < normal.count; i++) normal.setXYZ(i, out.x, out.y, out.z)
        return leaf
      }),
    ),
  }
}

// goes all the way around, because the camera turns with the fight
function ridge(distance, height, [foot, top], seed) {
  const steps = 360
  const positions = []
  const colors = []
  const index = []
  const [low, high] = [new Color(foot), new Color(top)]
  const wave = (angle, times, shift) => Math.abs(Math.sin(angle * times + shift * seed))
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const tall =
      height *
      (0.3 +
        0.75 * (1 - wave(angle, 3.5, 1)) ** 1.3 +
        0.35 * (1 - wave(angle, 8.5, 2)) +
        0.13 * (1 - wave(angle, 24, 3)) +
        0.05 * wave(angle, 61, 1))
    for (const [y, color] of [
      [-2, low],
      [tall * 0.25, low],
      [tall, high],
    ]) {
      positions.push(
        CENTRE[0] + Math.cos(angle) * distance,
        y,
        CENTRE[2] + Math.sin(angle) * distance,
      )
      color.toArray(colors, colors.length)
    }
    if (i === steps) break
    for (const row of [0, 1]) {
      const [a, b] = [i * 3 + row, i * 3 + row + 3]
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry.toNonIndexed()
}

export function createScenery() {
  const random = createRandom(31)
  const lanterns = LANTERNS.map(([x, z, turn]) => lantern(x, z, turn))
  const tower = pagoda([-13, -50], 1.25)
  const gate = torii([5.2, -10.5])
  const trees = [
    [[-9, -4], 1.5],
    [[18.5, -6], 1.7],
    [[-12, 14], 1.6],
    [[22, 13], 1.5],
    [[6, 23], 1.8],
    [[13, -19], 1.7],
    [[-4, -20], 1.5],
  ].map(([spot, size]) => tree(spot, size, random))
  const stones = range(26, () => {
    const angle = random() * Math.PI * 2
    const reach = 9 + random() * 14
    return place(
      new IcosahedronGeometry(0.2 + random() * 0.45, 1),
      [CENTRE[0] + Math.cos(angle) * reach, 0.05, CENTRE[2] + Math.sin(angle) * reach],
      [random() * 3, random() * 3, 0],
      [1.3, 0.7, 1],
    )
  })
  return {
    solid: join([
      paint('#7e8791', ...lanterns.flatMap(({ stone }) => stone), ...stones),
      paint('#c4b79c', ...tower.walls),
      paint('#5b2a26', ...tower.posts),
      paint('#2a3442', ...tower.roofs),
      paint('#a83428', ...gate.red),
      paint('#23262e', ...gate.dark),
      paint('#cfc5aa', ...gate.rope),
      paint('#3c302c', ...trees.flatMap(({ wood }) => wood)),
    ]),
    leaves: join(
      ['#a33a2e', '#c4553a', '#842a30', '#d07a45'].map((color, i) =>
        paint(color, ...trees.flatMap(({ leaves }) => leaves).filter((_, j) => j % 4 === i)),
      ),
    ),
    far: join([
      ridge(210, 62, ['#5d6d85', '#36455c'], 4),
      ridge(130, 26, ['#4c5b71', '#1b2535'], 9),
    ]),
    lights: join([...lanterns.map(({ light }) => light), ...tower.windows]),
  }
}

export function createNight() {
  // turned inside out, so the velocity pass sees it as well
  const geometry = new SphereGeometry(330, 40, 24).scale(-1, 1, 1)
  const material = new ShaderMaterial({
    depthWrite: false,
    uniforms: { moon: { value: MOON } },
    vertexShader: /* glsl */ `
      varying vec3 vRay;
      void main() {
        vRay = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 moon;
      varying vec3 vRay;
      float hash(vec3 p) {
        p = fract(p * 0.3183 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
          f.z);
      }
      void main() {
        vec3 ray = normalize(vRay);
        float up = max(ray.y, 0.0);
        vec3 color = mix(vec3(0.05, 0.085, 0.16), vec3(0.006, 0.013, 0.045), pow(up, 0.55));
        float toMoon = max(dot(ray, moon), 0.0);
        color += vec3(0.32, 0.4, 0.55) * (0.22 * pow(toMoon, 14.0) + 0.5 * pow(toMoon, 260.0));

        vec3 cell = floor(ray * 150.0);
        float star = step(0.9965, hash(cell)) * smoothstep(0.42, 0.1, length(fract(ray * 150.0) - 0.5));
        color += star * vec3(0.55, 0.62, 0.75) * smoothstep(0.05, 0.3, up);

        float disc = smoothstep(0.99715, 0.9974, dot(ray, moon));
        float seas = noise(ray * 34.0 + 5.0) * 0.6 + noise(ray * 80.0) * 0.4;
        color = mix(color, vec3(1.25, 1.2, 1.02) * (0.72 + 0.4 * seas), disc);

        vec3 p = vec3(ray.x * 3.0, ray.y * 11.0, ray.z * 3.0);
        float cloud = noise(p) * 0.55 + noise(p * 2.3) * 0.3 + noise(p * 5.1) * 0.15;
        cloud = smoothstep(0.5, 0.78, cloud) * smoothstep(0.02, 0.16, up) * smoothstep(0.75, 0.35, up);
        color = mix(color, vec3(0.07, 0.1, 0.17) + vec3(0.5, 0.55, 0.62) * pow(toMoon, 22.0), cloud * 0.75);
        gl_FragColor = vec4(color, 1.0);
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.renderOrder = -1
  mesh.frustumCulled = false
  return { mesh, dispose: () => [geometry, material].forEach((x) => x.dispose()) }
}

const PETALS = 90
const BOX = [22, 5, 22]

// leaves on the wind; each one shrinks to nothing before it starts again on the other side
export function createPetals() {
  const random = createRandom(6)
  const root = new Group()
  const geometry = new CircleGeometry(0.045, 6).scale(1, 0.55, 1)
  const material = new MeshBasicMaterial({ color: '#c96a58', side: DoubleSide })
  const petals = range(PETALS, () => {
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    root.add(mesh)
    return { mesh, start: BOX.map((size) => random() * size), pace: 0.75 + random() * 0.6 }
  })
  const set = ({ mesh, start, pace }, time) => {
    const wind = [1.7, -0.38, 0.55]
    const at = start.map((value, axis) => {
      const moved =
        value + wind[axis] * pace * time + 0.25 * Math.sin(time * 1.7 * pace + value * 3 + axis)
      return ((moved % BOX[axis]) + BOX[axis]) % BOX[axis]
    })
    const edge = Math.min(...at.map((value, axis) => Math.min(value, BOX[axis] - value)))
    mesh.position.set(CENTRE[0] + at[0] - BOX[0] / 2, at[1], CENTRE[2] + at[2] - BOX[2] / 2)
    mesh.rotation.set(time * 2.6 * pace + start[0], time * 1.9 * pace, start[2])
    mesh.scale.setScalar(Math.min(1, edge * 2.5) + 1e-4)
    mesh.updateMatrix()
  }
  return {
    root,
    update: (time) => petals.forEach((petal) => set(petal, time)),
    remember: (time, save, now) =>
      petals.forEach((petal) => {
        set(petal, time)
        save(petal.mesh, petal.mesh.matrix)
        set(petal, now)
      }),
    dispose: () => [geometry, material].forEach((x) => x.dispose()),
  }
}
