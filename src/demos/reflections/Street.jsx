import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import Reflections from './Reflections.jsx'
import { createWorld, SKY, SUN } from './world.js'

const swing = (hero, time) => {
  hero.rotation.set(
    Math.sin(time * 0.9) * 0.02,
    Math.sin(time * 0.45) * 0.3,
    Math.sin(time * 1.25) * 0.07,
  )
}

// the comparison has a second copy of the street, the shared clock keeps both heroes together
function Street({ labels, ...settings }) {
  const world = useMemo(() => createWorld(labels), [labels])
  useEffect(() => () => world.dispose(), [world])
  useFrame(() => swing(world.hero, performance.now() / 1000))

  return (
    <>
      {world.meshes.map((mesh) => (
        <primitive key={mesh.uuid} object={mesh} />
      ))}
      <hemisphereLight args={[SKY.color, SKY.ground, SKY.power]} />
      <directionalLight
        castShadow
        position={SUN.direction.clone().multiplyScalar(60).toArray()}
        color={SUN.color}
        intensity={SUN.power}
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={36}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-normalBias={0.04}
      />
      <Reflections world={world} {...settings} />
    </>
  )
}

export default Street
