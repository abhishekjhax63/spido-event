// Chapter 01 — THE ARRIVAL. Rooftop city, the character swings in,
// lands and settles into the cinematic cover pose.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { Hero, type HeroPose } from '../objects/Hero'
import { Skyline } from '../objects/Skyline'
import { WebStrands } from '../objects/WebStrands'
import { Particles } from '../objects/Particles'
import { lerp } from '../lib/rng'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'
import { createGlowTexture } from '../lib/textures'

/** Slow crimson shockwave that travels across the rooftop as the hero lands (spec 07). */
function Shockwave({ progress }: { progress: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (!ref.current) return
    // fires on touchdown (~0.30), expands across the surface and fades by ~0.62
    const t = THREE.MathUtils.clamp((progress - 0.3) / 0.32, 0, 1)
    const s = 0.6 + t * 5.4
    ref.current.scale.set(s, s, s)
    ref.current.visible = progress > 0.28 && t < 1
    ;(ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.7
  })
  return (
    <mesh ref={ref} position={[0.9, -0.75, 6]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.72, 1.0, 64]} />
      <meshBasicMaterial
        color="#e50932"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

export function CityScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()
  const heroGroup = useRef<THREE.Group>(null)

  const pose: HeroPose = p < 0.24 ? 'swing' : p < 0.42 ? 'land' : p < 0.66 ? 'crouch' : 'stand'

  const strands = useMemo(
    () => [
      { from: [-14, 12, -6] as [number, number, number], to: [-3, 1.2, 7] as [number, number, number], sag: 1.4, phase: 0 },
      { from: [15, 14, -9] as [number, number, number], to: [4, 1.0, 7] as [number, number, number], sag: 1.8, phase: 1.6 },
      { from: [0, 16, -12] as [number, number, number], to: [0.5, 2, 8] as [number, number, number], sag: 2.2, phase: 3.1 },
      { from: [-9, 9, 9] as [number, number, number], to: [5, 1.4, 6] as [number, number, number], sag: 1.1, phase: 4.4 },
    ],
    [],
  )

  const shadowTex = useMemo(() => createGlowTexture('#000000', 0.2), [])

  useFrame(() => {
    if (!heroGroup.current) return
    // arrival trajectory: drop in from the upper-left, settle on the ledge
    const t = THREE.MathUtils.clamp(p / 0.42, 0, 1)
    const ease = t * t * (3 - 2 * t)
    heroGroup.current.position.x = lerp(-7, 0.9, ease)
    heroGroup.current.position.y = lerp(7.5, 0.28, ease)
    heroGroup.current.position.z = lerp(-1, 6, ease)
    heroGroup.current.rotation.z = lerp(0.5, 0, ease)
  })

  return (
    <group>
      <Atmosphere color="#05070f" density={0.028} />
      <CameraDolly position={[0, 1.1, 12.5]} target={[0.6, 1.4, 5]} parallax={0.9} />

      {/* cinematic light rig — crimson key, electric fill, cold rim */}
      <ambientLight intensity={0.25} color="#2a3550" />
      <directionalLight position={[-8, 12, 6]} intensity={1.1} color="#5f7bd8" />
      <spotLight position={[9, 10, 10]} angle={0.7} penumbra={0.8} intensity={18} color="#e50932" distance={40} />
      <pointLight position={[0, 3, 8]} intensity={6} color="#185adb" distance={22} />

      <group ref={heroGroup} position={[0.9, 0.28, 6]}>
        <Hero pose={pose} scale={0.82} urgency={1.3} />
        {/* grounded contact shadow */}
        <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 3.4]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.7} />
        </mesh>
      </group>

      {/* the night city — towers, window lighting, drifting clouds, the
          rooftop the character lands on and its wet reflections (spec 07) */}
      <Skyline count={quality.cityBuildings} seed={3} radius={44} peak={30} showRoof />

      <Shockwave progress={p} />

      <WebStrands strands={strands} tension={Math.max(0, 1 - p)} opacity={0.42} />

      {quality.particles > 0 && (
        <Particles count={Math.min(1600, quality.particles)} area={42} height={30} mode="rain" color="#a9c0e0" size={0.07} />
      )}
    </group>
  )
}
