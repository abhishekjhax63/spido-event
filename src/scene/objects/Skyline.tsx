// Procedural night city. Reused by the hero (Chapter 01) and the ending.
// Instanced-friendly: individual meshes but a shared geometry and cloned
// (image-shared) window textures, so it stays cheap on mid-range devices.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createCloudTexture, createWindowTexture } from '../lib/textures'
import { makeRng } from '../lib/rng'
import { obsidian } from '../lib/materials'

type Props = {
  count: number
  seed?: number
  radius?: number
  /** peak building height */
  peak?: number
  /** roof ledge the character lands on (hero only) */
  showRoof?: boolean
}

type Building = {
  x: number
  z: number
  w: number
  d: number
  h: number
}

export function Skyline({ count, seed = 7, radius = 46, peak = 34, showRoof = false }: Props) {
  const cloudsRef = useRef<THREE.Group>(null)
  const flickerRef = useRef<THREE.Group>(null)

  const buildings = useMemo<Building[]>(() => {
    const rng = makeRng(seed)
    const list: Building[] = []
    for (let i = 0; i < count; i++) {
      const ang = rng.range(0, Math.PI * 2)
      const dist = radius * (0.35 + Math.pow(rng.next(), 0.75) * 0.65)
      const w = rng.range(3.4, 7.6)
      const d = rng.range(3.4, 7.6)
      const near = 1 - dist / (radius * 1.2)
      const h = rng.range(6, peak) * (0.45 + near * 0.85)
      list.push({ x: Math.cos(ang) * dist, z: Math.sin(ang) * dist, w, d, h })
    }
    // Feature towers framing the view (like the hero plate)
    list.push({ x: -14, z: -22, w: 8, d: 8, h: peak * 1.35 })
    list.push({ x: 17, z: -19, w: 7, d: 7, h: peak * 1.5 })
    list.push({ x: 4, z: -30, w: 9, d: 9, h: peak * 1.2 })
    return list
  }, [count, seed, radius, peak])

  const textures = useMemo(
    () => Array.from({ length: 6 }, () => createWindowTexture({ cols: 16, rows: 34 })),
    [],
  )

  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const cloudTex = useMemo(() => createCloudTexture(3), [])
  const cloudGeo = useMemo(() => new THREE.PlaneGeometry(70, 30), [])
  const roofMat = useMemo(() => obsidian({ roughness: 0.5, metalness: 0.7 }), [])

  const clouds = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        y: 12 + i * 5,
        z: -18 - i * 6,
        x: (i - 2) * 9,
        s: 1 + i * 0.22,
      })),
    [],
  )

  useFrame((_, dt) => {
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((c, i) => {
        c.position.x += dt * (0.25 + i * 0.05)
        if (c.position.x > 48) c.position.x = -48
      })
    }
    if (flickerRef.current) {
      const g = flickerRef.current.children
      for (let i = 0; i < g.length; i++) {
        const m = (g[i] as THREE.Mesh).material as THREE.MeshStandardMaterial
        const base = 0.85 + Math.sin(i * 3.1) * 0.18
        m.emissiveIntensity = base + Math.sin(performance.now() * 0.002 + i) * 0.06
      }
    }
  })

  return (
    <group>
      {/* ground haze plane catching the skyline lights */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#05060b" metalness={0.9} roughness={0.25} />
      </mesh>

      <group ref={flickerRef}>
        {buildings.map((b, i) => {
          const tex = textures[i % textures.length].clone()
          tex.needsUpdate = true
          tex.repeat.set(Math.max(1, b.w * 0.9), Math.max(2, b.h * 0.55))
          return (
            <mesh key={i} geometry={boxGeo} position={[b.x, b.h / 2, b.z]} scale={[b.w, b.h, b.d]}>
              <meshStandardMaterial
                color="#06070c"
                metalness={0.5}
                roughness={0.62}
                map={tex}
                emissiveMap={tex}
                emissive="#ffffff"
                emissiveIntensity={0.9}
                fog
              />
            </mesh>
          )
        })}
      </group>

      {/* drifting cloud layers */}
      <group ref={cloudsRef}>
        {clouds.map((c, i) => (
          <mesh key={i} geometry={cloudGeo} position={[c.x, c.y, c.z]} scale={c.s}>
            <meshBasicMaterial
              map={cloudTex}
              transparent
              opacity={0.5}
              depthWrite={false}
              blending={THREE.NormalBlending}
              fog
            />
          </mesh>
        ))}
      </group>

      {showRoof && (
        <group position={[0, -0.6, 9]}>
          {/* rooftop slab the character crouches on */}
          <mesh receiveShadow position={[0, 0, -3]}>
            <boxGeometry args={[46, 1.2, 20]} />
            <primitive object={roofMat} attach="material" />
          </mesh>
          <mesh position={[0, -1.5, -3]}>
            <boxGeometry args={[46, 2, 20]} />
            <meshStandardMaterial color="#030407" metalness={0.4} roughness={0.8} />
          </mesh>
          {/* ledge lip */}
          <mesh position={[0, 0.75, 6.9]}>
            <boxGeometry args={[46, 0.35, 0.5]} />
            <meshStandardMaterial color="#0b0d13" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* wet reflection streaks */}
          <mesh position={[0, 0.62, -1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[44, 14]} />
            <meshStandardMaterial
              color="#0a0c12"
              metalness={1}
              roughness={0.12}
              transparent
              opacity={0.55}
            />
          </mesh>
        </group>
      )}
    </group>
  )
}
