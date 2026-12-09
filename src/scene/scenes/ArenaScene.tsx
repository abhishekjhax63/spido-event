// Gaming universe — futuristic esports arena (spec 11).

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { Particles } from '../objects/Particles'
import { DataCubes } from '../objects/Holo'
import { Hero, type HeroPose } from '../objects/Hero'
import { AttachedStrand } from '../objects/WebStrands'
import { createGridTexture } from '../lib/textures'
import { obsidian, titanium } from '../lib/materials'
import { lerp } from '../lib/rng'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

function LedWall({ position, rotation, size }: { position: [number, number, number]; rotation: [number, number, number]; size: [number, number] }) {
  const tex = useMemo(() => {
    const t = createGridTexture('#8c1230')
    t.repeat.set(size[0] * 1.6, size[1] * 1.6)
    return t
  }, [size])
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    if (mat.current) mat.current.opacity = 0.55 + Math.sin(performance.now() * 0.002) * 0.12
  })
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial ref={mat} map={tex} transparent opacity={0.6} toneMapped={false} />
    </mesh>
  )
}

/** A single esports battle-station: desk, live monitor, keyboard, chair (spec 11). */
function GamingStation({ position }: { position: [number, number, number] }) {
  const screen = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    if (screen.current) {
      const t = performance.now() * 0.001
      screen.current.color.setHSL(0.6, 1, 0.4 + Math.sin(t * 2 + position[0]) * 0.12)
    }
  })
  return (
    <group position={position}>
      {/* desk */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.9, 0.08, 0.95]} />
        <meshStandardMaterial color="#0b0d13" metalness={0.85} roughness={0.35} />
      </mesh>
      {([[-0.82, -0.34], [0.82, -0.34], [-0.82, 0.38], [0.82, 0.38]] as const).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.21, z]}>
          <boxGeometry args={[0.07, 0.42, 0.07]} />
          <meshStandardMaterial color="#2a2f39" metalness={1} roughness={0.4} />
        </mesh>
      ))}
      {/* monitor frame + live screen */}
      <mesh position={[0, 0.95, -0.22]}>
        <boxGeometry args={[1.5, 0.86, 0.05]} />
        <meshStandardMaterial color="#14161d" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.95, -0.185]}>
        <planeGeometry args={[1.34, 0.72]} />
        <meshBasicMaterial ref={screen} color="#2f7dff" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.58, -0.22]}>
        <boxGeometry args={[0.08, 0.28, 0.08]} />
        <meshStandardMaterial color="#22262f" metalness={1} roughness={0.4} />
      </mesh>
      {/* keyboard */}
      <mesh position={[0, 0.48, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.86, 0.3]} />
        <meshStandardMaterial color="#1a1d26" metalness={0.6} roughness={0.55} />
      </mesh>
      {/* gaming chair */}
      <mesh position={[0, 0.28, 0.78]}>
        <boxGeometry args={[0.55, 0.1, 0.55]} />
        <meshStandardMaterial color="#14060b" metalness={0.55} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.62, 1.0]}>
        <boxGeometry args={[0.55, 0.66, 0.08]} />
        <meshStandardMaterial color="#14060b" metalness={0.55} roughness={0.55} />
      </mesh>
    </group>
  )
}

const STATIONS: [number, number, number][] = [
  [-3.9, 1.05, 2.2],
  [-1.3, 1.05, 2.2],
  [1.3, 1.05, 2.2],
  [3.9, 1.05, 2.2],
]

export function ArenaScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()
  const spots = useRef<THREE.Group>(null)
  const heroGroup = useRef<THREE.Group>(null)

  // Chapter 02 — THE BATTLE: the hero shoots a web, leaps and swings in
  // toward the arena (real skeletal pose blending, not a CSS slide).
  const pose: HeroPose = p < 0.3 ? 'shoot' : 'swing'

  const spotLayout = useMemo(
    () =>
      Array.from({ length: 4 }, (_, i) => ({
        x: -9 + i * 6,
        phase: i * 1.4,
      })),
    [],
  )

  useFrame(() => {
    if (spots.current) {
      spots.current.children.forEach((c, i) => {
        c.rotation.z = Math.sin(performance.now() * 0.0006 + i * 1.4) * 0.5
        c.rotation.x = Math.cos(performance.now() * 0.0005 + i) * 0.35
      })
    }
    if (heroGroup.current) {
      const t = Math.min(1, Math.max(0, p))
      const e = t * t * (3 - 2 * t)
      heroGroup.current.position.x = lerp(-11, 2.4, e)
      heroGroup.current.position.y = lerp(9.6, 3.0, e) + Math.sin(e * Math.PI) * 2.6
      heroGroup.current.position.z = lerp(5, -2, e)
      heroGroup.current.rotation.z = lerp(-0.5, -0.05, e)
    }
  })

  return (
    <group>
      <Atmosphere color="#0a0206" density={0.024} />
      <CameraDolly position={[0, 2.2, 13 - p * 2]} target={[0, 2.2, 0]} parallax={0.9} />

      <ambientLight intensity={0.2} color="#3a1520" />
      <spotLight position={[0, 12, 8]} angle={0.6} penumbra={0.7} intensity={26} color="#e50932" distance={45} />
      <pointLight position={[-8, 4, 4]} intensity={8} color="#185adb" distance={26} />
      <pointLight position={[8, 4, 4]} intensity={8} color="#ff3550" distance={26} />

      {/* arena floor */}
      <mesh position={[0, -0.01, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 60]} />
        <meshStandardMaterial color="#08060a" metalness={0.85} roughness={0.32} />
      </mesh>

      {/* stage */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[16, 1, 10]} />
        <primitive object={obsidian({ metalness: 0.9, roughness: 0.3 })} attach="material" />
      </mesh>
      <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15, 9]} />
        <meshStandardMaterial color="#120309" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* realistic gaming equipment — battle-stations facing the arena (spec 11) */}
      {STATIONS.map((s, i) => (
        <GamingStation key={i} position={s} />
      ))}

      {/* giant LED walls */}
      <LedWall position={[0, 7, -14]} rotation={[0, 0, 0]} size={[34, 14]} />
      <LedWall position={[-17, 6, -4]} rotation={[0, Math.PI / 2.4, 0]} size={[26, 12]} />
      <LedWall position={[17, 6, -4]} rotation={[0, -Math.PI / 2.4, 0]} size={[26, 12]} />

      {/* stage truss */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[7.4 * s, 3.4, 0]} rotation={[0, 0, 0]}>
            <boxGeometry args={[0.3, 6.2, 0.3]} />
            <primitive object={titanium({ color: '#3f4550' })} attach="material" />
          </mesh>
          <mesh position={[7.4 * s, 6.4, 0]}>
            <boxGeometry args={[0.3, 0.3, 9]} />
            <primitive object={titanium({ color: '#3f4550' })} attach="material" />
          </mesh>
        </group>
      ))}

      {/* sweeping spotlights */}
      <group ref={spots} position={[0, 7.6, -1]}>
        {spotLayout.map((s, i) => (
          <group key={i} position={[s.x, 0, 0]}>
            <mesh position={[0, -4, 0]}>
              <coneGeometry args={[2.2, 8, 20, 1, true]} />
              <meshBasicMaterial color="#ff3b5c" transparent opacity={0.09} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.26, 0.34, 0.5, 16]} />
              <primitive object={titanium({ color: '#565d6c' })} attach="material" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Chapter 02 — the hero swings in toward the arena, web trailing behind */}
      <group ref={heroGroup} position={[-11, 9.6, 5]}>
        <Hero pose={pose} scale={0.8} urgency={1.2} />
      </group>
      <AttachedStrand anchor={[-9, 14, -3]} target={heroGroup} opacity={0.5} sag={1.1} />

      {/* three-dimensional game portals */}
      {[-4.6, 4.6].map((x, i) => (
        <group key={i} position={[x, 3.2, -6]}>
          <mesh>
            <torusGeometry args={[1.7, 0.09, 10, 48]} />
            <meshStandardMaterial color="#2b040e" emissive={i ? '#ff3550' : '#185adb'} emissiveIntensity={2.6} toneMapped={false} />
          </mesh>
          <mesh>
            <circleGeometry args={[1.6, 40]} />
            <meshBasicMaterial color={i ? '#3a0713' : '#04102e'} transparent opacity={0.5} toneMapped={false} />
          </mesh>
          <pointLight color={i ? '#ff3550' : '#4da3ff'} intensity={6} distance={10} />
        </group>
      ))}

      {quality.tier !== 'low' && <DataCubes count={quality.tier === 'ultra' ? 46 : 26} spread={14} />}
      <Particles count={800} area={26} height={16} mode="dust" color="#ff6a86" size={0.08} />
    </group>
  )
}
