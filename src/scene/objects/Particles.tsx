import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createGlowTexture } from '../lib/textures'
import { makeRng } from '../lib/rng'

type Mode = 'rain' | 'dust' | 'embers'

/** Shared GPU point-field particle system (rain, dust, embers). */
export function Particles({
  count = 1200,
  area = 40,
  height = 26,
  mode = 'rain',
  color = '#9fb4d8',
  size = 0.09,
  speed = 1,
}: {
  count?: number
  area?: number
  height?: number
  mode?: Mode
  color?: string
  size?: number
  speed?: number
}) {
  const ref = useRef<THREE.Points>(null)
  const tex = useMemo(() => createGlowTexture(color, 0.4), [color])

  const { positions, vel } = useMemo(() => {
    const rng = makeRng(9)
    const positions = new Float32Array(count * 3)
    const vel = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = rng.range(-area, area)
      positions[i * 3 + 1] = rng.range(-2, height)
      positions[i * 3 + 2] = rng.range(-area, 4)
      vel[i] = rng.range(0.6, 1.6)
    }
    return { positions, vel }
  }, [count, area, height])

  useFrame((_, dt) => {
    if (!ref.current) return
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    for (let i = 0; i < count; i++) {
      if (mode === 'rain') {
        arr[i * 3 + 1] -= vel[i] * dt * 22 * speed
        arr[i * 3] -= vel[i] * dt * 2 * speed
        if (arr[i * 3 + 1] < -3) {
          arr[i * 3 + 1] = height
          arr[i * 3] = (Math.random() - 0.5) * area * 2
        }
      } else if (mode === 'dust') {
        arr[i * 3 + 1] += vel[i] * dt * 0.4 * speed
        arr[i * 3] += Math.sin(performance.now() * 0.0002 + i) * dt * 0.6
        if (arr[i * 3 + 1] > height) arr[i * 3 + 1] = -2
      } else {
        arr[i * 3 + 1] += vel[i] * dt * 2.4 * speed
        if (arr[i * 3 + 1] > height) {
          arr[i * 3 + 1] = -2
          arr[i * 3] = (Math.random() - 0.5) * area * 2
        }
      }
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={tex}
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={mode === 'dust' ? 0.35 : 0.7}
        depthWrite={false}
        blending={mode === 'rain' ? THREE.AdditiveBlending : THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}
