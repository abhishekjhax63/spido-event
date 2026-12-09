// Chapter 06 / grand ending — rooftop, city into the distance, web strands
// forming the emblem (spec 29).

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { Skyline } from '../objects/Skyline'
import { WebStrands } from '../objects/WebStrands'
import { Hero } from '../objects/Hero'
import { Particles } from '../objects/Particles'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'
import type { Strand } from '../objects/WebStrands'

type V3 = [number, number, number]
const st = (from: V3, to: V3, sag: number, phase: number): Strand => ({ from, to, sag, phase })

const EMBLEM_STRANDS: Strand[] = [
  st([0, 6, 0], [-3.4, 1.4, 0], 0.6, 0),
  st([0, 6, 0], [3.4, 1.4, 0], 0.6, 0.4),
  st([0, 6, 0], [-2.2, 3.0, 0], 0.3, 0.8),
  st([0, 6, 0], [2.2, 3.0, 0], 0.3, 1.2),
  st([-3.4, 1.4, 0], [-2.2, 3.0, 0], 0.2, 1.6),
  st([3.4, 1.4, 0], [2.2, 3.0, 0], 0.2, 2.0),
  st([-2.2, 3.0, 0], [2.2, 3.0, 0], 0.25, 2.4),
  st([-3.4, 1.4, 0], [3.4, 1.4, 0], 0.5, 2.8),
]

export function FinalScene() {
  const quality = getQuality()
  const p = useCinematic((s) => s.sceneProgress)
  const emblem = useRef<THREE.Group>(null)

  useFrame(() => {
    if (emblem.current) {
      const t = Math.max(0.001, Math.min(1, (p - 0.3) / 0.5))
      emblem.current.scale.setScalar(t)
      emblem.current.rotation.z = (1 - t) * 0.3
    }
  })

  const strands = useMemo(() => EMBLEM_STRANDS, [])

  return (
    <group>
      <Atmosphere color="#04060e" density={0.03} />
      <CameraDolly position={[0, 2.0, 13]} target={[0, 2.6, -6]} parallax={0.8} />

      <ambientLight intensity={0.22} color="#2a3550" />
      <directionalLight position={[-6, 10, 8]} intensity={1} color="#5f7bd8" />
      <spotLight position={[6, 9, 9]} angle={0.7} penumbra={0.8} intensity={16} color="#e50932" distance={40} />

      <Skyline count={quality.cityBuildings} seed={13} radius={44} peak={30} />

      {/* the hero on the rooftop ledge */}
      <group position={[3.4, 0.35, 6]}>
        <Hero pose="crouch" scale={0.8} urgency={1} />
      </group>

      {/* web strands forming the emblem, floating behind the hero */}
      <group ref={emblem} position={[0, 3.4, -2]}>
        <WebStrands strands={strands} tension={0.6} opacity={0.6} color="#e7ecf6" />
      </group>

      <Particles count={Math.min(1400, quality.particles)} area={38} height={26} mode="dust" color="#b9c8de" size={0.07} />
    </group>
  )
}
