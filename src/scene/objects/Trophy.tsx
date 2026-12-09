// Championship trophy + mechanical podium (spec 13 / 19).

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { bronze, gold, obsidian, silver, titanium } from '../lib/materials'

export function Trophy({ scale = 1, spin = 0.25 }: { scale?: number; spin?: number }) {
  const ref = useRef<THREE.Group>(null)

  const latheGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      [0.0, 0.0],
      [0.86, 0.0],
      [0.86, 0.16],
      [0.5, 0.22],
      [0.46, 0.55],
      [0.6, 0.9],
      [0.98, 1.28],
      [1.1, 1.62],
      [1.04, 1.7],
      [0.9, 1.62],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 48)
  }, [])

  const goldMat = useMemo(() => gold(), [])

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * spin
  })

  return (
    <group ref={ref} scale={scale}>
      <mesh geometry={latheGeo} castShadow>
        <primitive object={goldMat} attach="material" />
      </mesh>
      {/* handles */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.86 * s, 1.05, 0]} rotation={[0, 0, (Math.PI / 2) * s]}>
          <torusGeometry args={[0.32, 0.055, 10, 28, Math.PI * 1.2]} />
          <primitive object={goldMat} attach="material" />
        </mesh>
      ))}
      {/* plinth */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.9, 1.0, 0.16, 32]} />
        <primitive object={obsidian({ metalness: 0.9, roughness: 0.25 })} attach="material" />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.66, 0.03, 8, 40]} />
        <primitive object={titanium({ color: '#caa62f' })} attach="material" />
      </mesh>
      <pointLight color="#ffd27a" intensity={5} distance={7} position={[0, 1.6, 0]} />
    </group>
  )
}

/** Three mechanical podium platforms that rise from the floor. */
export function Podium({ rise = 1, active = 0 }: { rise?: number; active?: number }) {
  const group = useRef<THREE.Group>(null)
  const placed = useRef<THREE.Group[]>([])

  const mats = useMemo(
    () => [gold(), silver(), bronze()],
    [],
  )
  const tiers = useMemo(
    () => [
      { x: 0, h: 1.45, rank: 1, y: 0 },
      { x: -2.4, h: 0.95, rank: 2, y: 0 },
      { x: 2.4, h: 0.62, rank: 3, y: 0 },
    ],
    [],
  )

  useFrame((_, dt) => {
    placed.current.forEach((g, i) => {
      if (!g) return
      const target = rise
      const current = g.position.y
      g.position.y = THREE.MathUtils.lerp(current, target * tiers[i].h, 1 - Math.exp(-4 * dt))
      const highlight = i === active ? 1 : 0
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, highlight * 0.24, 1 - Math.exp(-3 * dt))
    })
    if (group.current) group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, active * 0.06, 0.04)
  })

  return (
    <group ref={group}>
      {tiers.map((t, i) => (
        <group
          key={i}
          ref={(o) => {
            if (o) placed.current[i] = o
          }}
          position={[t.x, -2.2, 0]}
        >
          {/* top surface */}
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.95, 0.95, 0.2, 40]} />
            <primitive object={mats[i]} attach="material" />
          </mesh>
          {/* mechanical shaft */}
          <mesh position={[0, -0.6, 0]}>
            <cylinderGeometry args={[0.78, 0.86, 1.3, 32]} />
            <primitive object={obsidian({ metalness: 0.85, roughness: 0.35 })} attach="material" />
          </mesh>
          <mesh position={[0, 0.28, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.82, 0.03, 8, 40]} />
            <primitive object={titanium({ color: '#7a8291' })} attach="material" />
          </mesh>
          <mesh position={[0, -0.5, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.8, 0.02, 8, 40]} />
            <primitive object={titanium({ color: '#4c525d' })} attach="material" />
          </mesh>
          {/* rank number plate */}
          <mesh position={[0, -0.2, 0.87]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.5, 0.5, 0.04]} />
            <primitive object={obsidian({ metalness: 0.7, roughness: 0.3 })} attach="material" />
          </mesh>
          <pointLight
            color={i === 0 ? '#ffd27a' : i === 1 ? '#dfe6f2' : '#e0995a'}
            intensity={rise > 0.5 ? 6 : 0}
            distance={6}
            position={[0, 1.2, 0]}
          />
        </group>
      ))}
    </group>
  )
}
