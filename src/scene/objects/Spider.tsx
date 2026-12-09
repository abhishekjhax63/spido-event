// Procedural 8-legged mechanical spider (spec 06 + easter egg).
// Every leg is an articulated 3-joint chain driven procedurally, so the
// assembly + walk are genuine 3D animation rather than a translated frame.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createGlowTexture } from '../lib/textures'
import { crimsonEnergy, obsidian, titanium } from '../lib/materials'
import { damp } from '../lib/rng'

type State = 'assemble' | 'idle' | 'walk'

type Props = {
  /** 0..1 assembly progress */
  progress?: number
  state?: State
  scale?: number
  /** overall crimson energy level 0..1 */
  energy?: number
}

const FEMUR = 1.55
const TIBIA = 2.35
const LEG_ANGLES = [30, 68, 112, 150].flatMap((a) => [a, 180 + (180 - a)])

function Leg({
  angle,
  basePitch,
  delay,
  state,
  progress,
}: {
  angle: number
  basePitch: number
  delay: number
  state: State
  progress: number
}) {
  const femur = useRef<THREE.Group>(null)
  const tibia = useRef<THREE.Group>(null)
  const root = useRef<THREE.Group>(null)

  const phase = useMemo(() => (angle / 360) * Math.PI * 2, [angle])

  useFrame((_, dt) => {
    if (!root.current || !femur.current || !tibia.current) return

    // Assembly: each leg flies in from a random far position and locks.
    const local = THREE.MathUtils.clamp((progress - delay) / (1 - delay), 0, 1)
    const ease = local * local * (3 - 2 * local)
    root.current.position.x = THREE.MathUtils.lerp(6.5, 1.05, ease)
    root.current.rotation.y = THREE.MathUtils.lerp(1.1, 0, ease) * (angle > 180 ? -1 : 1)
    root.current.scale.setScalar(THREE.MathUtils.lerp(0.001, 1, ease))

    const t = performance.now() * 0.001
    if (state === 'idle') {
      const tw = Math.sin(t * 1.4 + phase) * 0.06
      femur.current.rotation.z = damp(femur.current.rotation.z, basePitch + 0.16 + tw, 6, dt)
      tibia.current.rotation.z = damp(tibia.current.rotation.z, -1.5 + tw * 0.5, 6, dt)
    } else if (state === 'walk') {
      const step = Math.sin(t * 4 + phase * 2)
      femur.current.rotation.z = damp(femur.current.rotation.z, basePitch + 0.1 + step * 0.34, 10, dt)
      tibia.current.rotation.z = damp(
        tibia.current.rotation.z,
        -1.35 - Math.max(0, step) * 0.6,
        10,
        dt,
      )
    } else {
      femur.current.rotation.z = damp(femur.current.rotation.z, basePitch + 0.16, 8, dt)
      tibia.current.rotation.z = damp(tibia.current.rotation.z, -1.5, 8, dt)
    }
  })

  return (
    <group ref={root} rotation-y={(angle * Math.PI) / 180} position={[1.05, 0, 0]}>
      <group ref={femur} rotation-z={basePitch + 0.16}>
        <mesh position={[FEMUR / 2, 0, 0]} rotation-z={Math.PI / 2} castShadow>
          <capsuleGeometry args={[0.14, FEMUR, 4, 8]} />
          <primitive object={titanium({ color: '#6d7584' })} attach="material" />
        </mesh>
        <mesh position={[FEMUR, 0, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <primitive object={obsidian({ metalness: 0.9, roughness: 0.3 })} attach="material" />
        </mesh>
        <group ref={tibia} position={[FEMUR, 0, 0]}>
          <mesh position={[TIBIA / 2, 0, 0]} rotation-z={Math.PI / 2}>
            <capsuleGeometry args={[0.1, TIBIA, 4, 8]} />
            <primitive object={titanium({ color: '#565d6c' })} attach="material" />
          </mesh>
          {/* foot claw */}
          <mesh position={[TIBIA, -0.02, 0]} rotation-z={-0.6}>
            <coneGeometry args={[0.12, 0.6, 10]} />
            <primitive object={titanium({ color: '#3c424e' })} attach="material" />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Sparks({ progress }: { progress: number }) {
  const ref = useRef<THREE.Points>(null)
  const count = 180
  const tex = useMemo(() => createGlowTexture('#ff5a1f', 0.35), [])

  const { positions, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const b = Math.random() * Math.PI
      const r = 1 + Math.random() * 1.4
      positions[i * 3] = Math.sin(b) * Math.cos(a) * r
      positions[i * 3 + 1] = Math.cos(b) * r * 0.5
      positions[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r
      velocities[i * 3] = Math.cos(a) * (0.4 + Math.random())
      velocities[i * 3 + 1] = (Math.random() - 0.2) * 1.2
      velocities[i * 3 + 2] = Math.sin(a) * (0.4 + Math.random())
    }
    return { positions, velocities }
  }, [])

  const alive = useRef(0)
  useFrame((_, dt) => {
    if (!ref.current) return
    const geo = ref.current.geometry as THREE.BufferGeometry
    const pos = geo.attributes.position as THREE.BufferAttribute
    alive.current += dt
    for (let i = 0; i < count; i++) {
      const arr = pos.array as Float32Array
      arr[i * 3] += velocities[i * 3] * dt * (0.4 + progress)
      arr[i * 3 + 1] += velocities[i * 3 + 1] * dt * (0.4 + progress)
      arr[i * 3 + 2] += velocities[i * 3 + 2] * dt * (0.4 + progress)
      // recycle
      if (alive.current > 0.6 + (i % 40) * 0.02) {
        arr[i * 3] *= 0.9
        arr[i * 3 + 1] *= 0.9
        arr[i * 3 + 2] *= 0.9
      }
    }
    pos.needsUpdate = true
    const mat = ref.current.material as THREE.PointsMaterial
    mat.opacity = Math.max(0, 1 - progress) * 0.9
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        size={0.5}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        color="#ff6a2f"
        sizeAttenuation
      />
    </points>
  )
}

export function Spider({ progress = 1, state = 'idle', scale = 1, energy = 1 }: Props) {
  const body = useRef<THREE.Group>(null)
  const coreMat = useMemo(() => crimsonEnergy(1.6 * energy + 1.4), [energy])

  const legs = useMemo(
    () =>
      LEG_ANGLES.map((angle, i) => ({
        angle,
        basePitch: -0.05 + (i % 2) * 0.04,
        delay: (i / LEG_ANGLES.length) * 0.55,
      })),
    [],
  )

  useFrame((_, dt) => {
    if (!body.current) return
    const t = performance.now() * 0.001
    const target = state === 'walk' ? Math.sin(t * 8) * 0.09 : Math.sin(t * 1.2) * 0.05
    body.current.position.y = damp(body.current.position.y, target, 6, dt)
    body.current.rotation.y += dt * (state === 'idle' ? 0.12 : 0.35)
    coreMat.emissiveIntensity = (1.4 * energy + 1.2) * (0.75 + 0.25 * Math.sin(t * 3))
  })

  return (
    <group scale={scale}>
      <group ref={body}>
        {/* mechanical core */}
        <mesh>
          <icosahedronGeometry args={[1.0, 1]} />
          <primitive object={titanium({ color: '#6f7787' })} attach="material" />
        </mesh>
        <mesh scale={0.72}>
          <icosahedronGeometry args={[1.0, 0]} />
          <primitive object={coreMat} attach="material" />
        </mesh>
        {/* crimson seam ring */}
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.02, 0.05, 8, 40]} />
          <primitive object={crimsonEnergy(2.2 * energy)} attach="material" />
        </mesh>
        {/* abdomen */}
        <mesh position={[0, 0.1, 1.15]} scale={[0.9, 0.7, 1.2]}>
          <icosahedronGeometry args={[0.9, 1]} />
          <primitive object={obsidian({ metalness: 0.85, roughness: 0.35 })} attach="material" />
        </mesh>
      </group>

      {legs.map((l, i) => (
        <Leg key={i} angle={l.angle} basePitch={l.basePitch} delay={l.delay} state={state} progress={progress} />
      ))}

      {progress < 1 && <Sparks progress={progress} />}

      {/* crimson under-glow */}
      <pointLight color="#e50932" intensity={6 * energy} distance={9} position={[0, -1.4, 0]} />
    </group>
  )
}
