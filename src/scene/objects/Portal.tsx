// Multiverse portal + glass-shatter barrier + mechanical rising platform
// used by the gaming→hackathon transition (spec 10 / 14) and the trophy
// reveal (spec 13).

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { portalMaterial } from '../shaders'
import { makeRng } from '../lib/rng'
import { obsidian, smokedGlass, titanium } from '../lib/materials'

/** Rotating-ring energy portal. `progress` 0..1 opens it. */
export function Portal({ progress = 0, radius = 3 }: { progress?: number; radius?: number }) {
  const rings = useRef<THREE.Group>(null)
  const mat = useMemo(() => portalMaterial('#e50932', '#185adb'), [])
  const surface = useRef<THREE.Mesh>(null)

  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt
    mat.uniforms.uProgress.value = progress
    if (rings.current) {
      rings.current.children.forEach((c, i) => {
        c.rotation.z += dt * (i % 2 === 0 ? 0.5 : -0.7) * (0.4 + progress)
        c.rotation.x += dt * 0.2 * (i % 3 === 0 ? 1 : -0.5)
      })
    }
    if (surface.current) surface.current.scale.setScalar(0.2 + progress * 0.8)
  })

  return (
    <group>
      <mesh ref={surface} position={[0, 0, 0]}>
        <circleGeometry args={[radius, 64]} />
        <primitive object={mat} attach="material" />
      </mesh>

      <group ref={rings}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 0, (i - 2) * 0.12]} rotation={[i * 0.4, i * 0.3, 0]}>
            <torusGeometry args={[radius * (0.72 + i * 0.09), 0.035, 8, 72]} />
            <primitive object={titanium({ color: i % 2 ? '#8792a6' : '#575e6b' })} attach="material" />
          </mesh>
        ))}
      </group>

      <mesh>
        <sphereGeometry args={[0.5, 24, 20]} />
        <meshBasicMaterial color="#cfe4ff" toneMapped={false} />
      </mesh>

      <pointLight color="#5f9bff" intensity={14} distance={20} />
    </group>
  )
}

/** Glass barrier that cracks and explodes into 3D fragments. */
export function GlassShards({ shatter = 0, cheap = false }: { shatter?: number; cheap?: boolean }) {
  const group = useRef<THREE.Group>(null)

  const shards = useMemo(() => {
    const rng = makeRng(11)
    const cols = cheap ? 6 : 9
    const rows = cheap ? 5 : 7
    const list: {
      pos: [number, number, number]
      dir: [number, number, number]
      rot: [number, number, number]
      size: number
    }[] = []
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const px = (x / (cols - 1) - 0.5) * 16 + rng.range(-0.3, 0.3)
        const py = (y / (rows - 1) - 0.5) * 10 + rng.range(-0.3, 0.3)
        const len = Math.hypot(px, py) + 0.001
        list.push({
          pos: [px, py, rng.range(-0.4, 0.4)],
          dir: [px / len, py / len, 0.6 + rng.next()],
          rot: [rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1)],
          size: rng.range(0.6, 1.5),
        })
      }
    }
    return list
  }, [cheap])

  const mat = useMemo(() => (cheap ? titanium({ color: '#3b6ea8' }) : smokedGlass(0.7)), [cheap])

  useFrame(() => {
    if (!group.current) return
    group.current.children.forEach((c, i) => {
      const s = shards[i]
      const p = Math.max(0, shatter)
      c.position.set(
        s.pos[0] + s.dir[0] * p * 7,
        s.pos[1] + s.dir[1] * p * 7,
        s.pos[2] + s.dir[2] * p * 6,
      )
      c.rotation.set(s.rot[0] * p * 4, s.rot[1] * p * 4, s.rot[2] * p * 4)
      c.scale.setScalar(Math.max(0.001, 1 - p * 0.92))
    })
  })

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <mesh key={i} position={s.pos}>
          <tetrahedronGeometry args={[s.size, 0]} />
          {/* clone material per-shard so individual opacity is possible if needed */}
          <primitive object={mat.clone()} attach="material" />
        </mesh>
      ))}
    </group>
  )
}

/** Floor panels that separate while a circular platform rises. */
export function RisingPlatform({ progress = 0 }: { progress?: number }) {
  const panels = useRef<THREE.Group>(null)
  const platform = useRef<THREE.Group>(null)

  const layout = useMemo(() => {
    const rng = makeRng(5)
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2
      return {
        angle: a,
        dist: 3.2,
        tilt: rng.range(-0.2, 0.2),
      }
    })
  }, [])

  useFrame((_, dt) => {
    const p = Math.max(0, Math.min(1, progress))
    if (panels.current) {
      panels.current.children.forEach((c, i) => {
        const l = layout[i]
        c.position.x = Math.cos(l.angle) * (2.6 + p * l.dist)
        c.position.z = Math.sin(l.angle) * (2.6 + p * l.dist)
        c.rotation.z = l.tilt + p * 0.5
      })
    }
    if (platform.current) {
      platform.current.position.y = THREE.MathUtils.lerp(platform.current.position.y, -1.4 + p * 2.6, 1 - Math.exp(-4 * dt))
    }
  })

  return (
    <group>
      <group ref={panels}>
        {layout.map((l, i) => (
          <mesh key={i} position={[Math.cos(l.angle) * 2.6, -0.6, Math.sin(l.angle) * 2.6]}>
            <boxGeometry args={[2.2, 0.3, 1.4]} />
            <primitive object={obsidian({ metalness: 0.85, roughness: 0.35 })} attach="material" />
          </mesh>
        ))}
      </group>

      <group ref={platform} position={[0, -1.4, 0]}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[2.0, 2.3, 0.5, 48]} />
          <primitive object={titanium({ color: '#6a7280' })} attach="material" />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[1.9, 1.9, 0.14, 48]} />
          <primitive object={obsidian({ metalness: 0.9, roughness: 0.25 })} attach="material" />
        </mesh>
        <mesh position={[0, 0.18, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.6, 0.05, 8, 60]} />
          <meshStandardMaterial color="#e50932" emissive="#e50932" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
