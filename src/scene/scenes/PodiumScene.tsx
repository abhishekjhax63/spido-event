// Chapter 05/06 — championship podium + ₹10L trophy reveal (spec 13 / 19).
// The hero lands beside the podium while individual spotlights fire up
// one by one as the platform rises.

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { Podium, Trophy } from '../objects/Trophy'
import { RisingPlatform } from '../objects/Portal'
import { Hero, type HeroPose } from '../objects/Hero'
import { Particles } from '../objects/Particles'
import { lerp } from '../lib/rng'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

const SPOT_LAYOUT: { pos: [number, number, number]; color: string; at: number }[] = [
  { pos: [-6.5, 9, 2.5], color: '#ffd9a0', at: 0.06 },
  { pos: [6.5, 9, 2.5], color: '#ffd9a0', at: 0.19 },
  { pos: [-6.5, 9, -6.5], color: '#e50932', at: 0.33 },
  { pos: [6.5, 9, -6.5], color: '#185adb', at: 0.47 },
]

export function PodiumScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()
  const heroGroup = useRef<THREE.Group>(null)
  const spotRefs = useRef<(THREE.SpotLight | null)[]>([])

  const rise = Math.min(1, Math.max(0, (p - 0.1) / 0.5))
  const trophy = Math.min(1, Math.max(0, (p - 0.35) / 0.5))

  // Chapter 05 — the hero lands beside the championship podium
  const pose: HeroPose = p < 0.4 ? 'land' : p < 0.7 ? 'crouch' : 'stand'

  useFrame(() => {
    // spotlights activate one by one (spec 13)
    spotRefs.current.forEach((s, i) => {
      if (!s) return
      const on = Math.min(1, Math.max(0, (p - SPOT_LAYOUT[i].at) / 0.08))
      s.intensity = on * 24
    })
    if (heroGroup.current) {
      const t = Math.min(1, Math.max(0, p))
      const e = t * t * (3 - 2 * t)
      heroGroup.current.position.x = lerp(9, 4.4, e)
      heroGroup.current.position.y = lerp(6, 0.2, e)
      heroGroup.current.rotation.z = lerp(0.5, 0, e)
      heroGroup.current.rotation.y = -0.5
    }
  })

  return (
    <group>
      <Atmosphere color="#04050b" density={0.026} />
      <CameraDolly position={[0, 2.4, 11 - p * 1.5]} target={[0, 1.6, 0]} parallax={0.7} />

      <ambientLight intensity={0.16} color="#28304a" />
      <spotLight position={[0, 11, 5]} angle={0.5} penumbra={0.7} intensity={20} color="#ffd9a0" distance={40} />
      <pointLight position={[-7, 3, 4]} intensity={5} color="#e50932" distance={22} />

      {/* dance of spotlights — each fires on its own cue */}
      {SPOT_LAYOUT.map((s, i) => (
        <spotLight
          key={i}
          ref={(o) => {
            spotRefs.current[i] = o
          }}
          position={s.pos}
          angle={0.42}
          penumbra={0.65}
          intensity={0}
          color={s.color}
          distance={42}
        />
      ))}

      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 60]} />
        <meshStandardMaterial color="#06070c" metalness={0.9} roughness={0.22} />
      </mesh>

      <RisingPlatform progress={rise} />
      <group position={[0, 0.2, 0]}>
        <Podium rise={rise} active={0} />
      </group>

      <group position={[0, 1.0, -3]} scale={1.5 + trophy * 0.4}>
        <Trophy scale={trophy > 0.02 ? trophy : 0.02} spin={0.2 + trophy * 0.3} />
      </group>

      {/* Chapter 05 — the hero lands beside the podium */}
      <group ref={heroGroup} position={[9, 6, 2]}>
        <Hero pose={pose} scale={0.7} urgency={1.2} />
      </group>

      <Particles count={quality.tier === 'low' ? 300 : 900} area={20} height={14} mode="embers" color="#ffcf8a" size={0.06} />
    </group>
  )
}
