// Multiverse portal + glass-shatter transition (spec 10 / 14).
// Chapter 03 — THE PORTAL: the hero swings through the energy portal.

import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { Portal, GlassShards } from '../objects/Portal'
import { Hero, type HeroPose } from '../objects/Hero'
import { AttachedStrand } from '../objects/WebStrands'
import { Particles } from '../objects/Particles'
import { lerp } from '../lib/rng'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

export function PortalScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()
  const heroGroup = useRef<THREE.Group>(null)

  // first half of the section shatters glass, second half opens the portal
  const shatter = Math.min(1, Math.max(0, p / 0.5))
  const open = Math.min(1, Math.max(0, (p - 0.35) / 0.65))

  // the hero swings toward and through the ring
  const pose: HeroPose = p < 0.45 ? 'swing' : 'crouch'

  useFrame(() => {
    if (!heroGroup.current) return
    const t = Math.min(1, Math.max(0, p))
    const e = t * t * (3 - 2 * t)
    heroGroup.current.position.x = lerp(-6.5, 0, e)
    heroGroup.current.position.y = lerp(3.4, 1.3, e) + Math.sin(e * Math.PI) * 1.2
    heroGroup.current.position.z = lerp(6.5, 0.4, e)
    heroGroup.current.rotation.z = lerp(0.4, 0, e)
  })

  return (
    <group>
      <Atmosphere color="#050610" density={0.02} />
      <CameraDolly position={[0, 1.6, 9 - open * 3]} target={[0, 1.6, 0]} parallax={0.7} />

      <ambientLight intensity={0.18} color="#2a3350" />
      <pointLight position={[0, 3, 6]} intensity={6} color="#185adb" distance={20} />

      <group scale={0.9}>
        <Portal progress={open} radius={3.2} />
      </group>

      {/* Chapter 03 — the hero swings in and drops through the portal */}
      <group ref={heroGroup} position={[-6.5, 3.4, 6.5]}>
        <Hero pose={pose} scale={0.72} urgency={1.3} />
      </group>
      <AttachedStrand anchor={[-5, 8, 4]} target={heroGroup} opacity={0.5} sag={0.9} />

      <GlassShards shatter={shatter} cheap={quality.tier === 'low' || quality.tier === 'medium'} />

      <Particles
        count={quality.tier === 'ultra' ? 1200 : 600}
        area={20}
        height={16}
        mode="embers"
        color={open > 0.5 ? '#5f9bff' : '#ff6a86'}
        size={0.07}
      />
    </group>
  )
}
