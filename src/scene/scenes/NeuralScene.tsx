// Chapter 04 — THE INTELLIGENCE. Interactive AI neural core (spec 17).
// The hero walks in and approaches the core.

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { NeuralCore } from '../objects/NeuralCore'
import { HoloPanel } from '../objects/Holo'
import { Hero, type HeroPose } from '../objects/Hero'
import { Particles } from '../objects/Particles'
import { lerp } from '../lib/rng'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

export function NeuralScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()
  const heroGroup = useRef<THREE.Group>(null)

  // Chapter 04 — the hero walks in and settles before the core
  const pose: HeroPose = p < 0.7 ? 'walk' : 'stand'

  useFrame(() => {
    if (!heroGroup.current) return
    const t = Math.min(1, Math.max(0, p))
    const e = t * t * (3 - 2 * t)
    heroGroup.current.position.x = lerp(5.2, 2.7, e)
    heroGroup.current.position.z = lerp(6.4, 2.9, e)
    heroGroup.current.rotation.y = lerp(0.9, 0.35, e)
  })

  return (
    <group>
      <Atmosphere color="#02040d" density={0.02} />
      <CameraDolly position={[0, 1.4, 10 - p * 1.5]} target={[0, 1.2, 0]} parallax={1.1} />

      <ambientLight intensity={0.2} color="#20305a" />
      <pointLight position={[0, 2, 5]} intensity={5} color="#185adb" distance={20} />

      {/* grounding floor so the approaching figure reads as standing */}
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#03040a" metalness={0.95} roughness={0.18} emissive="#08204f" emissiveIntensity={0.35} />
      </mesh>

      <NeuralCore nodes={quality.neuralNodes} radius={2.6} active />

      <HoloPanel position={[-4.6, 2.4, -1]} size={[2.2, 1.3]} rotation={[0, 0.4, 0]} />
      <HoloPanel position={[4.6, 1.6, -1]} size={[2.4, 1.5]} rotation={[0, -0.4, 0]} color="#3f8cff" />

      {/* Chapter 04 — the hero approaches the core */}
      <group ref={heroGroup} position={[5.2, -1.35, 6.4]}>
        <Hero pose={pose} scale={0.72} urgency={1.1} />
      </group>

      <Particles count={quality.tier === 'low' ? 300 : 900} area={18} height={12} mode="dust" color="#8fc2ff" size={0.06} />
    </group>
  )
}
