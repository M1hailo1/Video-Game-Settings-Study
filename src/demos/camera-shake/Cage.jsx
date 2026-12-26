import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { ConeGeometry } from 'three'
import { ball, bone, box, join, place, useDispose } from '../volumetrics/shapes.js'
import { cageGeometry } from './models.js'

const HAND = [0.4, -0.2, -0.78]
const HEAD = [0.4, -0.352, -0.78]
const FACING = 1.15

// a sleeve with uneven folds, wider toward the elbow
function folds() {
  const at = (t) => [0.04 + t * 0.2, 0.045 - t * 0.27, 0.06 + t * 0.42]
  const radius = (i) => 0.041 + i * 0.0024 + (i % 2) * 0.004 + Math.sin(i * 2.3) * 0.0025
  return Array.from({ length: 15 }, (_, i) =>
    bone(at(i / 15), at((i + 1) / 15), radius(i), radius(i + 1)),
  ).flat()
}

function build() {
  const tail = box([0.028, 0.008, 0.075], [0, -0.012, 0.07], [0.45, 0, 0])
  return {
    cage: cageGeometry(),
    bird: join([
      ball(0.038, [0, 0, 0], [0.9, 0.95, 1.25], [0.45, 0, 0]),
      ...bone([0, 0.012, -0.02], [0, 0.038, -0.03], 0.027, 0.022),
    ]),
    wings: join([
      ball(0.03, [0.03, 0.002, 0.018], [0.35, 0.72, 1.45], [0.4, 0, 0]),
      ball(0.03, [-0.03, 0.002, 0.018], [0.35, 0.72, 1.45], [0.4, 0, 0]),
      tail,
    ]),
    head: ball(0.027, [0, 0, 0]),
    eyes: join([ball(0.0055, [0.022, 0.006, -0.012]), ball(0.0055, [-0.022, 0.006, -0.012])]),
    beak: place(new ConeGeometry(0.008, 0.02, 10), [0, -0.002, -0.034], [-Math.PI / 2, 0, 0]),
    glove: join([
      ball(0.05, [0.012, 0.05, 0.02], [0.85, 0.95, 1.1]),
      ...[-0.03, -0.01, 0.01, 0.03].flatMap((z) => [
        ...bone([0.02, 0.07, z], [-0.03, 0.055, z], 0.0135, 0.0125),
        ...bone([-0.03, 0.055, z], [-0.018, 0.02, z], 0.0125, 0.011),
      ]),
    ]),
    sleeve: join([...folds()]),
  }
}

// it really swings even when the camera is held still.
// Birds keep their head in place while the body moves, so this one does too
function Cage({ run }) {
  const parts = useMemo(() => build(), [])
  useDispose(parts)
  const cageRef = useRef(null)
  const headRef = useRef(null)

  useFrame(() => {
    const angle = run.stride * Math.PI * 2
    const shiver = Math.sin(run.time * 23) * run.tremble * 0.07
    const breath = Math.sin(run.time * 1.6) * 0.003
    const cage = cageRef.current
    cage.position.set(
      HAND[0] + Math.sin(angle) * 0.009 * run.effort,
      HAND[1] - Math.cos(angle * 2) * 0.008 * run.effort + breath,
      HAND[2],
    )
    cage.rotation.set(
      Math.sin(angle * 2 + 0.6) * 0.022 * run.effort + shiver * 0.5,
      0,
      Math.sin(angle - 0.7) * 0.045 * run.effort + shiver,
    )
    // now and then it looks around
    const glance = Math.round(Math.sin(run.time * 0.9) + Math.sin(run.time * 0.37)) * 0.45
    headRef.current.position.set(HEAD[0] - 0.026, HEAD[1], HEAD[2] - 0.012)
    headRef.current.rotation.set(0, FACING + glance, 0)
  })

  return (
    <>
      <group ref={cageRef}>
        <mesh geometry={parts.cage}>
          <meshStandardMaterial color="#c99a4a" metalness={0.75} roughness={0.35} />
        </mesh>
        <group position={[0, -0.193, 0]} rotation={[0, FACING, 0]}>
          <mesh geometry={parts.bird}>
            <meshStandardMaterial color="#ffd23a" roughness={0.9} />
          </mesh>
          <mesh geometry={parts.wings}>
            <meshStandardMaterial color="#d99a17" roughness={0.9} />
          </mesh>
        </group>
        <mesh geometry={parts.glove}>
          <meshStandardMaterial color="#7a4d2b" roughness={0.75} />
        </mesh>
        <mesh geometry={parts.sleeve}>
          <meshStandardMaterial color="#5d7391" roughness={0.95} />
        </mesh>
      </group>
      <group ref={headRef}>
        <mesh geometry={parts.head}>
          <meshStandardMaterial color="#ffda4d" roughness={0.9} />
        </mesh>
        <mesh geometry={parts.eyes}>
          <meshStandardMaterial color="#120d08" roughness={0.2} />
        </mesh>
        <mesh geometry={parts.beak}>
          <meshStandardMaterial color="#e8803a" roughness={0.6} />
        </mesh>
      </group>
    </>
  )
}

export default Cage
