import { useEffect, useMemo } from 'react'
import { AdditiveBlending } from 'three'
import {
  awningTexture,
  bowlNeon,
  brickTexture,
  hotelNeon,
  menuTexture,
  openNeon,
  posterTexture,
  ramenNeon,
  shopTexture,
  shutterTexture,
  vendingTexture,
  wetAsphaltTexture,
} from './textures.js'

const METAL = '#33363c'

function createTextures() {
  return {
    bricks: brickTexture(3.75, 5),
    darkBricks: brickTexture(4, 5, 24),
    shopBricks: brickTexture(4, 2.8, 5),
    asphalt: wetAsphaltTexture(),
    ramen: ramenNeon(),
    bowl: bowlNeon(),
    hotel: hotelNeon(),
    open: openNeon(),
    menu: menuTexture(),
    shop: shopTexture(),
    vending: vendingTexture(),
    posters: [0, 1, 2].map(posterTexture),
    shutter: shutterTexture(),
    awning: awningTexture(),
  }
}

function Box({ size, color, map, roughness = 0.85, metalness = 0, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} map={map} roughness={roughness} metalness={metalness} />
    </mesh>
  )
}

// shows its texture at a fixed brightness, whatever light falls on it
function Lit({ size, map, color = 'white', brightness = 1, ...props }) {
  return (
    <mesh {...props}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color="black"
        emissive={color}
        emissiveMap={map}
        emissiveIntensity={brightness}
        roughness={0.4}
      />
    </mesh>
  )
}

function Neon({ size, map, brightness = 3, ...props }) {
  return (
    <mesh {...props}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={map}
        color={[brightness, brightness, brightness]}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

function Window({ lit, ...props }) {
  return (
    <group {...props}>
      <Box size={[1.5, 1.9, 0.12]} color="#b9b2a4" />
      <Lit
        size={[1.26, 1.66]}
        position-z={0.07}
        color={lit ?? '#1a2233'}
        brightness={lit ? 1.1 : 0.4}
      />
      <Box size={[0.06, 1.66, 0.04]} color="#b9b2a4" position-z={0.08} />
      <Box size={[1.26, 0.06, 0.04]} color="#b9b2a4" position={[0, 0.2, 0.08]} />
      <Box size={[1.7, 0.1, 0.3]} color="#8d877b" position={[0, -1, 0.1]} />
    </group>
  )
}

function RamenShop({ textures }) {
  return (
    <group>
      <Box size={[8, 4, 3]} color="#2b1b18" position={[-0.5, 2, -1.5]} />
      <Box
        size={[8, 5.6, 3]}
        color="#ffffff"
        map={textures.shopBricks}
        position={[-0.5, 6.8, -1.5]}
      />

      <Lit size={[4.5, 2.1]} map={textures.shop} brightness={1.3} position={[-1.9, 1.75, 0.02]} />
      {[-4.15, -2.65, -1.15, 0.35].map((x) => (
        <Box key={x} size={[0.09, 2.2, 0.1]} color="#120c0b" position={[x, 1.75, 0.05]} />
      ))}
      {[0.67, 2.2, 2.83].map((y) => (
        <Box key={y} size={[4.6, 0.09, 0.1]} color="#120c0b" position={[-1.9, y, 0.05]} />
      ))}

      <Box size={[1.2, 2.4, 0.08]} color="#541c1c" position={[1.35, 1.2, 0.04]} />
      <Lit size={[0.8, 1]} color="#ffc27a" brightness={1} position={[1.35, 1.65, 0.09]} />
      <Box
        size={[0.05, 0.4, 0.06]}
        color="#d8c48a"
        metalness={0.8}
        roughness={0.3}
        position={[0.9, 1.05, 0.12]}
      />
      <Lit size={[0.9, 1.2]} map={textures.menu} brightness={0.75} position={[2.75, 1.65, 0.03]} />

      <mesh position={[-0.9, 3.15, 0.55]} rotation-x={-1} castShadow>
        <planeGeometry args={[6.2, 1.3]} />
        <meshStandardMaterial map={textures.awning} roughness={0.9} side={2} />
      </mesh>

      <Box size={[5.4, 1.6, 0.14]} color="#16131a" position={[-0.9, 4.65, 0.08]} />
      <Neon size={[4, 1.25]} map={textures.ramen} position={[-0.35, 4.65, 0.2]} />
      <Neon size={[1.25, 1.25]} map={textures.bowl} position={[-2.85, 4.65, 0.2]} />

      <Window position={[-2.6, 7, 0]} lit="#ffd08a" />
      <Window position={[-0.4, 7, 0]} />
      <Window position={[1.8, 7, 0]} lit="#9fd0ff" />

      <Box size={[0.12, 4.4, 1]} color="#1b1a1f" position={[3.5, 5.4, 0.6]} />
      {[-1, 1].map((side) => (
        <Neon
          key={side}
          size={[0.95, 4.3]}
          map={textures.hotel}
          brightness={2.4}
          position={[3.5 + side * 0.08, 5.4, 0.6]}
          rotation-y={(side * Math.PI) / 2}
        />
      ))}
    </group>
  )
}

function LeftHouse({ textures }) {
  return (
    <group>
      <Box size={[7.5, 10, 3]} color="#ffffff" map={textures.bricks} position={[-8.25, 5, -1.6]} />
      <Box size={[1.3, 2.2, 0.8]} color="#d9e2ee" roughness={0.4} position={[-5.5, 1.1, 0.35]} />
      <Lit
        size={[1.16, 2.05]}
        map={textures.vending}
        brightness={1.2}
        position={[-5.5, 1.1, 0.76]}
      />
      {[-7.2, -8.6, -10].map((x, i) => (
        <group key={x} position={[x, 1.9, -0.06]}>
          <Box size={[1.16, 1.66, 0.06]} color="#15161a" />
          <mesh position-z={0.04}>
            <planeGeometry args={[1.04, 1.54]} />
            <meshStandardMaterial map={textures.posters[i]} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <Window position={[-5.9, 5, -0.08]} lit="#ffbe73" />
      <Window position={[-8.2, 5, -0.08]} />
      <Window position={[-10.5, 5, -0.08]} lit="#ffd9a0" />
      <Window position={[-5.9, 8, -0.08]} />
      <Window position={[-8.2, 8, -0.08]} lit="#c8e0ff" />
      <Box size={[0.12, 10, 0.12]} color={METAL} position={[-4.65, 5, 0]} />
    </group>
  )
}

function RightHouse({ textures }) {
  return (
    <group>
      <Box size={[8, 10, 3]} color="#c9c9d6" map={textures.darkBricks} position={[7.5, 5, -1.7]} />
      <mesh position={[5.6, 1.45, -0.17]}>
        <planeGeometry args={[2.8, 2.9]} />
        <meshStandardMaterial map={textures.shutter} roughness={0.5} metalness={0.3} />
      </mesh>
      <Neon size={[1.6, 0.8]} map={textures.open} brightness={2.6} position={[5.6, 3.5, -0.1]} />
      <Box size={[1.2, 2.3, 0.1]} color="#23323f" position={[8.3, 1.15, -0.17]} />
      <Window position={[5.6, 5.8, -0.18]} lit="#ffcf90" />
      <Window position={[8.2, 5.8, -0.18]} />
      <Window position={[5.6, 8.5, -0.18]} />
      <Window position={[8.2, 8.5, -0.18]} lit="#ffbe73" />
    </group>
  )
}

function StreetLamp(props) {
  return (
    <group {...props}>
      <mesh position-y={2.4} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 4.8, 10]} />
        <meshStandardMaterial color={METAL} roughness={0.5} metalness={0.6} />
      </mesh>
      <Box size={[0.4, 0.1, 0.4]} color={METAL} position-y={5.1} />
      <mesh position-y={4.92}>
        <sphereGeometry args={[0.17, 20, 12]} />
        <meshStandardMaterial color="black" emissive="#ffe3b5" emissiveIntensity={9} />
      </mesh>
    </group>
  )
}

function Furniture() {
  return (
    <group>
      <StreetLamp position={[-4.3, 0, 1.7]} />
      {/* bins and crates by the shutter */}
      <Box size={[0.7, 1, 0.6]} color="#234034" position={[7, 0.65, 0.4]} />
      <Box size={[0.76, 0.1, 0.66]} color="#182c24" position={[7, 1.2, 0.4]} />
      <Box size={[0.6, 0.35, 0.45]} color="#8a6238" position={[-3.9, 0.33, 0.6]} />
      <Box size={[0.6, 0.35, 0.45]} color="#a3763f" position={[-3.85, 0.69, 0.58]} />
      {/* stools in front of the window */}
      {[-2.6, -1.4, -0.2].map((x) => (
        <group key={x} position={[x, 0.15, 1]}>
          <mesh position-y={0.55} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.07, 20]} />
            <meshStandardMaterial color="#b3222d" roughness={0.4} />
          </mesh>
          <mesh position-y={0.27}>
            <cylinderGeometry args={[0.03, 0.03, 0.54, 8]} />
            <meshStandardMaterial color="#a8adb5" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Street({ textures }) {
  return (
    <>
      <LeftHouse textures={textures} />
      <RamenShop textures={textures} />
      <RightHouse textures={textures} />
      <Furniture />
      <Box size={[23.5, 0.15, 2.4]} color="#4d4b4c" position={[-0.25, 0.075, 1.1]} />
    </>
  )
}

// straight down under the lamp, not at the middle of the street
function aimDown(light) {
  if (!light) return
  light.target.position.set(-3, 0, 0)
  light.target.updateMatrixWorld()
}

function StreetScene() {
  const textures = useMemo(() => createTextures(), [])
  useEffect(
    () => () => {
      Object.values(textures)
        .flat()
        .forEach((texture) => texture.dispose())
    },
    [textures],
  )

  return (
    <>
      <color attach="background" args={['#060812']} />
      <hemisphereLight args={['#34406a', '#14100f', 0.9]} />
      <directionalLight position={[3, 7, 9]} color="#8ea6dd" intensity={0.35} />
      <spotLight
        ref={aimDown}
        position={[-4.3, 4.8, 2]}
        angle={1.25}
        penumbra={0.8}
        color="#ffd9a3"
        intensity={42}
        distance={16}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <pointLight position={[-1.9, 1.8, 1.6]} color="#ffb46a" intensity={9} distance={8} />
      <pointLight position={[-0.6, 4.7, 1.6]} color="#ff4fae" intensity={11} distance={9} />
      <pointLight position={[-5.5, 1.5, 1.9]} color="#a9d2ff" intensity={6} distance={6} />
      <pointLight position={[5.6, 3.4, 0.9]} color="#4dff9a" intensity={3} distance={5} />

      <Street textures={textures} />
      {/* the wet road is see-through, with a mirrored copy of the street under it */}
      <group scale-y={-1}>
        <Street textures={textures} />
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[-0.25, 0.005, 6]} receiveShadow>
        <planeGeometry args={[40, 14]} />
        <meshStandardMaterial map={textures.asphalt} transparent roughness={0.6} />
      </mesh>
    </>
  )
}

export default StreetScene
