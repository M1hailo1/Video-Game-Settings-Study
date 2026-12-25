import { RoundedBox } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import { DoubleSide, Path, Shape } from 'three'
import { createRandom } from '../difficulty/fight.js'
import { boxLabel, planks } from './textures.js'

const HALF = 3.2 // half the width of the attic
const KNEE = 0.9 // where the roof starts
const RIDGE = 3.6
const DEPTH = 3
const SLOPE = Math.atan2(RIDGE - KNEE, HALF)
const ROOF = Math.hypot(RIDGE - KNEE, HALF)
const WINDOW = { y: 2.05, radius: 0.5 }
const BEAM = '#8a6a4c'
const COVERS = ['#8c4a3c', '#4d6a72', '#b08a4a', '#5d6b47', '#6d5170', '#c0a583', '#3f5573']

function Block({ size, color, rough = 0.9, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  )
}

function Soft({ size, color, radius = 0.06, ...props }) {
  return (
    <RoundedBox args={size} radius={radius} smoothness={4} castShadow receiveShadow {...props}>
      <meshStandardMaterial color={color} roughness={0.95} />
    </RoundedBox>
  )
}

function Round({ args, color, rough = 0.85, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={args} />
      <meshStandardMaterial color={color} roughness={rough} />
    </mesh>
  )
}

function gable() {
  const shape = new Shape()
  // a bit bigger than the room, otherwise the sun leaks in along the edges
  const side = HALF + 0.15
  shape.moveTo(-side, -0.15)
  shape.lineTo(side, -0.15)
  shape.lineTo(side, KNEE + 0.1)
  shape.lineTo(0, RIDGE + 0.2)
  shape.lineTo(-side, KNEE + 0.1)
  const hole = new Path()
  hole.absarc(0, WINDOW.y, WINDOW.radius, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  return shape
}

// walls face inwards only, so from outside you look through them like into a doll's house
function Room() {
  const wall = useMemo(() => gable(), [])
  const wood = useMemo(() => {
    const floor = planks(8, 50, 3)
    floor.repeat.set(1, 1)
    const roof = planks(9, 54, 9)
    const back = planks(6, 58, 5)
    back.repeat.set(0.25, 0.35)
    return { floor, roof, back }
  }, [])
  useEffect(() => () => Object.values(wood).forEach((texture) => texture.dispose()), [wood])

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <planeGeometry args={[HALF * 2, DEPTH * 2]} />
        <meshStandardMaterial map={wood.floor} roughness={0.8} shadowSide={DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -DEPTH]} receiveShadow castShadow>
        <shapeGeometry args={[wall, 48]} />
        <meshStandardMaterial map={wood.back} roughness={0.95} shadowSide={DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * HALF, KNEE / 2, 0]}
            rotation={[0, (-side * Math.PI) / 2, 0]}
            receiveShadow
            castShadow
          >
            <planeGeometry args={[DEPTH * 2, KNEE]} />
            <meshStandardMaterial color="#b9a58b" roughness={0.95} shadowSide={DoubleSide} />
          </mesh>
          <group
            position={[(side * HALF) / 2, (KNEE + RIDGE) / 2, 0]}
            rotation={[0, 0, -side * SLOPE]}
          >
            <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]} receiveShadow castShadow>
              <planeGeometry args={[DEPTH * 2, ROOF]} />
              <meshStandardMaterial map={wood.roof} roughness={0.95} shadowSide={DoubleSide} />
            </mesh>
            {[-2.9, -1.95, -1, 0, 1, 1.95, 2.9].map((z) => (
              <Block key={z} size={[ROOF, 0.17, 0.11]} color={BEAM} position={[0, -0.085, z]} />
            ))}
          </group>
        </group>
      ))}
      <Block size={[HALF * 2, 0.1, 0.05]} color={BEAM} position={[0, 0.05, -DEPTH + 0.025]} />
      <Block size={[0.14, 0.24, DEPTH * 2]} color="#775a40" position={[0, RIDGE - 0.16, 0]} />
      {[-1.95, 0, 1.95].map((z) => (
        <Block key={z} size={[2.5, 0.15, 0.1]} color={BEAM} position={[0, 2.68, z]} />
      ))}
      <mesh position={[0, WINDOW.y, -DEPTH + 0.02]} castShadow receiveShadow>
        <torusGeometry args={[WINDOW.radius, 0.055, 12, 48]} />
        <meshStandardMaterial color="#e6dcc8" />
      </mesh>
      <Block
        size={[0.035, WINDOW.radius * 2, 0.04]}
        color="#e6dcc8"
        position={[0, WINDOW.y, -DEPTH]}
      />
      <Block
        size={[WINDOW.radius * 2, 0.035, 0.04]}
        color="#e6dcc8"
        position={[0, WINDOW.y, -DEPTH]}
      />
      <mesh position={[0, WINDOW.y, -DEPTH - 0.4]}>
        <circleGeometry args={[1.3, 40]} />
        <meshBasicMaterial color="#e9f1f5" />
      </mesh>
    </>
  )
}

function Carton({ size: [w, h, d], text, open = false, ...props }) {
  const map = useMemo(() => (text ? boxLabel(text) : null), [text])
  useEffect(() => () => map?.dispose(), [map])
  const color = '#c19a6b'
  return (
    <group {...props}>
      {open ? (
        <>
          <Block size={[w, 0.02, d]} color={color} position={[0, 0.01, 0]} />
          {[-1, 1].map((side) => (
            <group key={side}>
              <Block size={[0.015, h, d]} color={color} position={[(side * w) / 2, h / 2, 0]} />
              <Block size={[w, h, 0.015]} color={color} position={[0, h / 2, (side * d) / 2]} />
              <Block
                size={[0.2, 0.012, d]}
                color="#cba679"
                position={[side * (w / 2 + 0.08), h - 0.055, 0]}
                rotation={[0, 0, -side * 0.6]}
              />
            </group>
          ))}
        </>
      ) : (
        <>
          <Block size={[w, h, d]} color={color} position={[0, h / 2, 0]} />
          <Block size={[0.07, 0.004, d + 0.004]} color="#d9c39c" position={[0, h, 0]} />
        </>
      )}
      {map && (
        <mesh position={[0, h * 0.5, d / 2 + 0.012]} receiveShadow>
          <planeGeometry args={[w * 0.6, w * 0.225]} />
          <meshStandardMaterial map={map} roughness={0.95} />
        </mesh>
      )}
    </group>
  )
}

function Bookcase(props) {
  const books = useMemo(() => {
    const random = createRandom(21)
    const list = []
    for (let shelf = 0; shelf < 4; shelf++) {
      let x = -0.58
      while (x < 0.52) {
        const width = 0.028 + random() * 0.045
        if (random() < 0.09) x += 0.09 + random() * 0.12
        if (x + width > 0.58) break
        const height = 0.2 + random() * 0.1
        list.push({
          size: [width, height, 0.17 + random() * 0.05],
          position: [x + width / 2, 0.06 + shelf * 0.38 + height / 2, 0.02 + random() * 0.02],
          color: COVERS[Math.floor(random() * COVERS.length)],
        })
        x += width + 0.003
      }
    }
    return list
  }, [])
  const wood = '#8f6b49'
  return (
    <group {...props}>
      {[-0.62, 0.62].map((x) => (
        <Block key={x} size={[0.04, 1.6, 0.3]} color={wood} position={[x, 0.8, 0]} />
      ))}
      {[0.04, 0.42, 0.8, 1.18, 1.58].map((y) => (
        <Block key={y} size={[1.24, 0.035, 0.3]} color={wood} position={[0, y, 0]} />
      ))}
      <Block size={[1.24, 1.6, 0.02]} color="#7d5c3f" position={[0, 0.8, -0.15]} />
      {books.map((book, i) => (
        <Block key={i} {...book} />
      ))}
    </group>
  )
}

function Cat(props) {
  const fur = '#d08a4e'
  const ball = (position, scale, color = fur) => (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[1, 28, 20]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  )
  return (
    <group {...props}>
      {ball([0, 0.09, 0], [0.2, 0.11, 0.16])}
      {ball([0.15, 0.1, 0.1], [0.085, 0.075, 0.08])}
      {ball([0.2, 0.08, 0.155], [0.035, 0.025, 0.03], '#f3e2cc')}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0.13 + side * 0.045, 0.18, 0.1]} castShadow receiveShadow>
          <coneGeometry args={[0.028, 0.06, 4]} />
          <meshStandardMaterial color="#b87440" roughness={1} />
        </mesh>
      ))}
      <mesh
        position={[-0.02, 0.035, 0.05]}
        rotation={[Math.PI / 2, 0, 2.6]}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.2, 0.03, 10, 30, 2.6]} />
        <meshStandardMaterial color="#b87440" roughness={1} />
      </mesh>
    </group>
  )
}

function Armchair(props) {
  const cloth = '#7d8f78'
  return (
    <group {...props}>
      <Soft size={[0.94, 0.26, 0.86]} color={cloth} position={[0, 0.26, 0]} />
      <Soft size={[0.6, 0.17, 0.66]} color="#8fa189" position={[0, 0.45, 0.08]} />
      <Soft
        size={[0.92, 0.86, 0.22]}
        color={cloth}
        radius={0.1}
        position={[0, 0.72, -0.36]}
        rotation={[-0.14, 0, 0]}
      />
      {[-1, 1].map((side) => (
        <Soft
          key={side}
          size={[0.19, 0.52, 0.84]}
          color={cloth}
          radius={0.09}
          position={[side * 0.39, 0.42, 0.02]}
        />
      ))}
      {[-0.38, 0.38].flatMap((x) =>
        [-0.34, 0.34].map((z) => (
          <Round
            key={`${x}${z}`}
            args={[0.035, 0.025, 0.14, 12]}
            color="#5a4029"
            position={[x, 0.07, z]}
          />
        )),
      )}
      <Cat position={[0, 0.53, 0.12]} rotation={[0, 0.3, 0]} />
    </group>
  )
}

function Television(props) {
  return (
    <group {...props}>
      <Block size={[0.86, 0.32, 0.5]} color="#8a6645" position={[0, 0.16, 0]} />
      <Soft size={[0.66, 0.52, 0.42]} color="#6b5442" radius={0.04} position={[0, 0.58, 0]} />
      <Soft
        size={[0.44, 0.38, 0.05]}
        color="#39433f"
        radius={0.024}
        position={[-0.07, 0.59, 0.205]}
      />
      {[0.7, 0.58].map((y) => (
        <Round
          key={y}
          args={[0.028, 0.028, 0.04, 20]}
          color="#c9b48f"
          position={[0.24, y, 0.22]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      ))}
      {[-1, 1].map((side) => (
        <Round
          key={side}
          args={[0.006, 0.006, 0.5, 8]}
          color="#b9b9b2"
          rough={0.4}
          position={[side * 0.11, 1.05, -0.05]}
          rotation={[0, 0, -side * 0.45]}
        />
      ))}
      <group position={[-0.12, 0, 0.62]} rotation={[0, 0.25, 0]}>
        <Soft size={[0.32, 0.07, 0.24]} color="#d0cabd" radius={0.015} position={[0, 0.035, 0]} />
        <Block size={[0.12, 0.09, 0.02]} color="#5f5a58" position={[0, 0.11, -0.03]} />
        {[-0.09, -0.03].map((x) => (
          <Round
            key={x}
            args={[0.012, 0.012, 0.02, 14]}
            color="#a3463c"
            position={[x, 0.075, 0.08]}
          />
        ))}
      </group>
      <group position={[0.33, 0, 0.74]} rotation={[0, -0.5, 0]}>
        <Soft size={[0.17, 0.028, 0.075]} color="#d0cabd" radius={0.012} position={[0, 0.02, 0]} />
        {[0.035, 0.062].map((x) => (
          <Round
            key={x}
            args={[0.009, 0.009, 0.012, 12]}
            color="#a3463c"
            position={[x, 0.038, 0.01]}
          />
        ))}
        <Block size={[0.032, 0.012, 0.01]} color="#3c3937" position={[-0.05, 0.036, 0]} />
        <Block size={[0.01, 0.012, 0.032]} color="#3c3937" position={[-0.05, 0.036, 0]} />
      </group>
    </group>
  )
}

function Trunk(props) {
  return (
    <group {...props}>
      <Block size={[0.95, 0.36, 0.52]} color="#7a5a48" position={[0, 0.18, 0]} />
      <mesh position={[0, 0.36, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.26, 0.95, 32, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#856452" roughness={0.85} side={DoubleSide} />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <group key={x}>
          <Block size={[0.06, 0.37, 0.545]} color="#b59a62" rough={0.5} position={[x, 0.185, 0]} />
          <mesh position={[x, 0.36, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.272, 0.272, 0.06, 32, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#b59a62" roughness={0.5} side={DoubleSide} />
          </mesh>
        </group>
      ))}
      <Block size={[0.11, 0.13, 0.03]} color="#b59a62" rough={0.5} position={[0, 0.35, 0.275]} />
    </group>
  )
}

function BookPile({ count, seed, ...props }) {
  const books = useMemo(() => {
    const random = createRandom(seed)
    const list = []
    for (let i = 0, y = 0; i < count; i++) {
      const height = 0.028 + random() * 0.035
      list.push({
        size: [0.2 + random() * 0.07, height, 0.27 + random() * 0.05],
        position: [(random() - 0.5) * 0.04, y + height / 2, (random() - 0.5) * 0.04],
        rotation: [0, (random() - 0.5) * 0.7, 0],
        color: COVERS[Math.floor(random() * COVERS.length)],
      })
      y += height
    }
    return list
  }, [count, seed])
  return (
    <group {...props}>
      {books.map((book, i) => (
        <Block key={i} {...book} />
      ))}
    </group>
  )
}

function Globe(props) {
  return (
    <group {...props}>
      <Round args={[0.12, 0.14, 0.03, 32]} color="#6b4a30" position={[0, 0.015, 0]} />
      <Round args={[0.015, 0.015, 0.1, 12]} color="#b59a62" position={[0, 0.07, 0]} />
      <mesh position={[0, 0.28, 0]} rotation={[0, 0, 1.2]} castShadow receiveShadow>
        <torusGeometry args={[0.185, 0.01, 10, 40, Math.PI * 1.1]} />
        <meshStandardMaterial color="#b59a62" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.165, 36, 24]} />
        <meshStandardMaterial color="#7fa3a8" roughness={0.6} />
      </mesh>
    </group>
  )
}

function Attic({ labels }) {
  return (
    <>
      <color attach="background" args={['#191512']} />
      <hemisphereLight args={['#fff1dd', '#b89a7c', 2.3]} />
      <directionalLight
        position={[2.4, 7.6, -12]}
        color="#ffd9a3"
        intensity={5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-far={30}
        shadow-normalBias={0.03}
      />
      <Room />

      <Bookcase position={[-1.55, 0, -2.72]} />
      <Trunk position={[1.3, 0, -2.45]} rotation={[0, -0.12, 0]} />
      <BookPile count={4} seed={5} position={[1.15, 0.62, -2.45]} />
      <Armchair position={[-1.55, 0, -0.55]} rotation={[0, 0.75, 0]} />
      <BookPile count={8} seed={12} position={[-0.72, 0, -1.25]} rotation={[0, 0.4, 0]} />
      <Television position={[2.35, 0, -0.95]} rotation={[0, -0.95, 0]} />

      <Carton
        size={[0.72, 0.5, 0.55]}
        text={labels.books}
        position={[-2.35, 0, 0.95]}
        rotation={[0, 0.5, 0]}
      />
      <Carton
        size={[0.5, 0.36, 0.42]}
        text={labels.winter}
        position={[-2.38, 0.5, 0.92]}
        rotation={[0, 0.75, 0]}
      />
      <Carton
        size={[0.62, 0.42, 0.5]}
        text={labels.games}
        open
        position={[2.05, 0, 1.05]}
        rotation={[0, -0.35, 0]}
      />
      <Carton
        size={[0.45, 0.4, 0.45]}
        text={labels.secret}
        position={[-0.25, 0, -2.6]}
        rotation={[0, 0.1, 0]}
      />
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={i}
          size={[0.3, 0.38, 0.035]}
          color={COVERS[(i * 2 + 1) % COVERS.length]}
          position={[2.02 + i * 0.012, 0.26, 0.9 + i * 0.07]}
          rotation={[-0.12, -0.35, 0]}
        />
      ))}
      <Globe position={[-1.3, 1.6, -2.7]} />

      {[0, 1, 2].map((i) => (
        <group
          key={i}
          position={[2.72 - i * 0.07, 0, 1.9 + i * 0.12]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <group rotation={[-0.22, 0, 0]}>
            <Block
              size={[0.7 - i * 0.12, 0.8 - i * 0.16, 0.04]}
              color="#a07b4f"
              position={[0, 0.4 - i * 0.08, 0]}
            />
            <Block
              size={[0.56 - i * 0.12, 0.66 - i * 0.16, 0.01]}
              color="#cdbfa6"
              position={[0, 0.4 - i * 0.08, 0.022]}
            />
          </group>
        </group>
      ))}
      <group position={[-2.86, 0.09, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
        <Round args={[0.09, 0.09, 1.7, 24]} color="#9a4f43" />
        <Round args={[0.045, 0.045, 1.71, 20]} color="#5d2f29" />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[0.1, 0.012, 0.35]} receiveShadow>
        <circleGeometry args={[0.95, 56]} />
        <meshStandardMaterial color="#a9746a" roughness={1} />
      </mesh>
    </>
  )
}

export default Attic
