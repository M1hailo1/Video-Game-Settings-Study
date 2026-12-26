import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { Raycaster, Vector2, Vector3 } from 'three'
import Guard from './Guard.jsx'
import Houses from './Houses.jsx'
import { createLights, disposeLights, LAMP_COLORS } from './lights.js'
import { ARCADE, step } from './night.js'
import Nightling from './Nightling.jsx'
import { Car, Laundry, Scaffold, Shelter } from './Props.jsx'
import Volumetrics from './Volumetrics.jsx'

const raycaster = new Raycaster()
const pointer = new Vector2()
const chest = new Vector3()
const nearest = new Vector3()

// the lamp follows the mouse, and goes back to searching on its own when the mouse leaves
function Aim({ night, uv }) {
  const element = useThree((state) => state.events.connected)
  const camera = useThree((state) => state.camera)
  const still = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    if (!element) return
    const point = (event) => {
      const box = element.getBoundingClientRect()
      pointer.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      )
      raycaster.setFromCamera(pointer, camera)
      const { origin, direction } = raycaster.ray
      chest.set(night.creature.x, 1.3, night.creature.z)
      raycaster.ray.closestPointToPoint(chest, nearest)
      // stop at the ground or at the houses on either side
      const ground = direction.y < 0 ? -origin.y / direction.y : 22
      const side = direction.x < 0 ? ARCADE.street : 4.5
      const wall = (side - origin.x) / direction.x
      const far = Math.min(ground, wall > 0 ? wall : 22, 22)
      const spot = nearest.distanceTo(chest) < 0.75 ? chest : raycaster.ray.at(far, nearest)
      night.pointer = spot.toArray()
    }
    const leave = () => {
      night.pointer = null
    }
    element.addEventListener('pointermove', point)
    element.addEventListener('pointerleave', leave)
    return () => {
      leave()
      element.removeEventListener('pointermove', point)
      element.removeEventListener('pointerleave', leave)
    }
  }, [element, camera, night])

  useFrame((_, dt) => step(night, Math.min(dt, 0.05), { uv, still }), -1)
  return null
}

// main = the canvas that moves the shared night, the other half of the comparison only shows it
function Street({ night, main = false, uv, labels, ...fog }) {
  const lights = useMemo(() => createLights(), [])
  useEffect(() => () => disposeLights(lights), [lights])

  useFrame(() => {
    lights.lamp.color.set(LAMP_COLORS[uv ? 'uv' : 'plain'])
    lights.lamp.target.position.set(...night.aim)
  })

  return (
    <>
      {main && <Aim night={night} uv={uv} />}
      <color attach="background" args={['#0a101d']} />
      <hemisphereLight args={['#6f8dc4', '#2c2a30', 0.42]} />
      <pointLight args={['#a9bde8', 9, 9, 2]} position={[0.9, 3, 4.2]} />
      <primitive object={lights.group} />
      <Houses night={night} uv={uv} message={labels.ink} />
      <Scaffold />
      <Laundry night={night} />
      <Car />
      <Shelter sign={labels.board} />
      <Guard night={night} uv={uv} />
      <Nightling night={night} lights={lights} />
      <Volumetrics lights={lights} night={night} {...fog} />
    </>
  )
}

export default Street
