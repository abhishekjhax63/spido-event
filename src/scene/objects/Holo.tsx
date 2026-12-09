// Holographic elements for the hackathon universe + AI section
// (spec 15 / 16): floating glass panels, data cubes, product holograms
// and assembling blueprints.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { holoMaterial } from '../shaders'
import { makeRng } from '../lib/rng'
import { electricEnergy, titanium } from '../lib/materials'

export function HoloPanel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [2.4, 1.6],
  color = '#185adb',
}: {
  position?: [number, number, number]
  rotation?: [number, number, number]
  size?: [number, number]
  color?: string
}) {
  const mat = useMemo(() => holoMaterial(color), [color])
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt
    if (ref.current) ref.current.position.y = position[1] + Math.sin(performance.now() * 0.0008 + position[0]) * 0.06
  })
  return (
    <mesh ref={ref} position={position} rotation={rotation}>
      <planeGeometry args={[size[0], size[1]]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}

export function HoloPanelField({ count = 6, spread = 7 }: { count?: number; spread?: number }) {
  const panels = useMemo(() => {
    const rng = makeRng(33)
    return Array.from({ length: count }, (_, i) => ({
      position: [
        rng.range(-spread, spread),
        rng.range(-1.5, 3.5),
        rng.range(-spread, 2),
      ] as [number, number, number],
      rotation: [0, rng.range(-0.7, 0.7), 0] as [number, number, number],
      size: [rng.range(1.4, 3.2), rng.range(0.9, 2)] as [number, number],
      color: i % 3 === 0 ? '#3f8cff' : '#1d5fd0',
    }))
  }, [count, spread])

  return (
    <group>
      {panels.map((p, i) => (
        <HoloPanel key={i} position={p.position} rotation={p.rotation} size={p.size} color={p.color} />
      ))}
    </group>
  )
}

/** Code/data fragments drifting along ordered pathways. */
export function DataCubes({ count = 40, spread = 10 }: { count?: number; spread?: number }) {
  const group = useRef<THREE.Group>(null)
  const data = useMemo(() => {
    const rng = makeRng(17)
    return Array.from({ length: count }, () => ({
      x: rng.range(-spread, spread),
      y: rng.range(-2, 4),
      z: rng.range(-spread, 1),
      speed: rng.range(0.3, 1.3),
      size: rng.range(0.08, 0.24),
    }))
  }, [count, spread])

  const mat = useMemo(() => electricEnergy(1.8), [])

  useFrame((_, dt) => {
    if (!group.current) return
    group.current.children.forEach((c, i) => {
      c.position.y += data[i].speed * dt
      c.rotation.x += dt * 1.2
      c.rotation.y += dt * 0.8
      if (c.position.y > 4.5) c.position.y = -2
    })
  })

  return (
    <group ref={group}>
      {data.map((d, i) => (
        <mesh key={i} position={[d.x, d.y, d.z]}>
          <boxGeometry args={[d.size, d.size, d.size]} />
          <primitive object={mat} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

/** Rotating product hologram (chrome object with energy cage). */
export function ProductObject({
  position = [0, 1.2, 0],
  scale = 1,
}: {
  position?: [number, number, number]
  scale?: number
}) {
  const group = useRef<THREE.Group>(null)
  const chrome = useMemo(() => titanium({ color: '#dfe6f2', roughness: 0.12, metalness: 1 }), [])
  useFrame((_, dt) => {
    if (!group.current) return
    group.current.rotation.y += dt * 0.5
    group.current.rotation.x = Math.sin(performance.now() * 0.0006) * 0.2
  })
  return (
    <group ref={group} position={position} scale={scale}>
      <mesh>
        <icosahedronGeometry args={[0.9, 0]} />
        <primitive object={chrome} attach="material" />
      </mesh>
      <mesh scale={1.35}>
        <icosahedronGeometry args={[0.9, 0]} />
        <meshBasicMaterial color="#2f7dff" wireframe transparent opacity={0.4} toneMapped={false} />
      </mesh>
      <pointLight color="#4da3ff" intensity={4} distance={6} />
    </group>
  )
}

/** Blueprint wireframe that assembles as `progress` goes 0→1 (Round 01). */
export function BlueprintWire({ progress = 0, color = '#4da3ff' }: { progress?: number; color?: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame(() => {
    if (ref.current) {
      const p = Math.max(0.001, progress)
      ref.current.scale.setScalar(p)
      ref.current.rotation.y = progress * Math.PI * 1.2
    }
  })
  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[2.6, 2, 2.2, 3, 3, 3]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.7} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <coneGeometry args={[0.7, 0.9, 4]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  )
}
