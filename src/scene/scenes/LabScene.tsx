// Hackathon universe — futuristic innovation laboratory (spec 15).

import { useMemo } from 'react'
import * as THREE from 'three'
import { CameraDolly } from '../lib/CameraDolly'
import { Atmosphere } from '../lib/Atmosphere'
import { HoloPanelField, DataCubes, ProductObject } from '../objects/Holo'
import { Particles } from '../objects/Particles'
import { createGridTexture } from '../lib/textures'
import { smokedGlass, titanium } from '../lib/materials'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

export function LabScene() {
  const p = useCinematic((s) => s.sceneProgress)
  const quality = getQuality()

  const floorTex = useMemo(() => {
    const t = createGridTexture('#1c5fd6')
    t.repeat.set(14, 14)
    return t
  }, [])

  return (
    <group>
      <Atmosphere color="#03060f" density={0.026} />
      <CameraDolly position={[0, 1.9, 11 - p * 2.2]} target={[0, 1.7, 0]} parallax={0.8} />

      <ambientLight intensity={0.28} color="#2a3550" />
      <spotLight position={[0, 10, 6]} angle={0.7} penumbra={0.8} intensity={16} color="#3f8cff" distance={40} />
      <pointLight position={[-7, 3, 2]} intensity={6} color="#185adb" distance={22} />
      <pointLight position={[7, 3, 2]} intensity={5} color="#7fd0ff" distance={22} />

      {/* reflective lab floor with energy grid */}
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 70]} />
        <meshStandardMaterial color="#04060c" metalness={0.95} roughness={0.16} map={floorTex} emissive="#0a2a6b" emissiveIntensity={0.5} />
      </mesh>

      {/* glass partitions */}
      {[-8, 8].map((x, i) => (
        <mesh key={i} position={[x, 2.4, -2]}>
          <planeGeometry args={[6, 5]} />
          <primitive
            object={quality.tier === 'ultra' ? smokedGlass(0.85) : titanium({ color: '#16233d', transparent: true, opacity: 0.35 })}
            attach="material"
          />
        </mesh>
      ))}

      {/* energy pathways on the floor */}
      {[-3, 0, 3].map((x, i) => (
        <mesh key={i} position={[x, 0.01, 6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 26]} />
          <meshBasicMaterial color="#3f8cff" transparent opacity={0.7} toneMapped={false} />
        </mesh>
      ))}

      <HoloPanelField count={quality.tier === 'low' ? 3 : 6} spread={8} />
      <ProductObject position={[0, 1.4, -1]} scale={1.1} />
      {quality.tier !== 'low' && <DataCubes count={quality.tier === 'ultra' ? 54 : 30} spread={13} />}
      <Particles count={700} area={22} height={14} mode="dust" color="#7fb2ff" size={0.07} />
    </group>
  )
}
