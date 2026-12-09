// Interactive 3D neural core (spec 17). A GPU point-cloud of connected
// neurons with pointer-reactive activation, plus rotating metallic rings.
// The network gradually morphs between abstract intelligence patterns —
// an organic shell, a crystalline lattice and a double helix — so the core
// genuinely transforms rather than only pulsing.

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createGlowTexture } from '../lib/textures'
import { makeRng } from '../lib/rng'
import { electricEnergy, titanium } from '../lib/materials'

type Props = { nodes: number; radius?: number; active?: boolean }

/** minimum time a pattern is held before morphing on (ms) */
const HOLD_MS = 3600

export function NeuralCore({ nodes, radius = 2.4, active = true }: Props) {
  const group = useRef<THREE.Group>(null)
  const points = useRef<THREE.Points>(null)
  const glowTex = useMemo(() => createGlowTexture('#7fb2ff', 0.4), [])
  const pointer = useThree((s) => s.pointer)

  const { patterns, sizes, edges } = useMemo(() => {
    const rng = makeRng(21)
    const shell = new Float32Array(nodes * 3)
    const lattice = new Float32Array(nodes * 3)
    const helix = new Float32Array(nodes * 3)
    const sizes = new Float32Array(nodes)

    const n = Math.max(2, Math.ceil(Math.cbrt(nodes)))
    const step = (radius * 1.7) / (n - 1 || 1)

    for (let i = 0; i < nodes; i++) {
      // 01 — organic spherical shell (denser toward the centre)
      const r = radius * (0.35 + Math.pow(rng.next(), 0.6) * 0.65)
      const theta = rng.range(0, Math.PI * 2)
      const phi = Math.acos(rng.range(-1, 1))
      shell[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      shell[i * 3 + 1] = r * Math.cos(phi)
      shell[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)

      // 02 — crystalline lattice
      const ix = i % n
      const iy = Math.floor(i / n) % n
      const iz = Math.floor(i / (n * n)) % n
      lattice[i * 3] = -radius * 0.85 + ix * step
      lattice[i * 3 + 1] = -radius * 0.85 + iy * step
      lattice[i * 3 + 2] = -radius * 0.85 + iz * step

      // 03 — double helix
      const t1 = i / nodes
      const strand = i % 2 ? 1 : -1
      const ang = t1 * Math.PI * 12 * strand
      const hr = radius * (0.4 + 0.35 * Math.sin(t1 * Math.PI))
      helix[i * 3] = Math.cos(ang) * hr
      helix[i * 3 + 1] = (t1 - 0.5) * radius * 2
      helix[i * 3 + 2] = Math.sin(ang) * hr

      sizes[i] = 0.05 + rng.next() * 0.14
    }

    // synapse edges stored as index pairs so the lines morph with the points
    const pairs: number[] = []
    const maxEdges = Math.min(900, nodes * 2)
    let count = 0
    for (let i = 0; i < nodes && count < maxEdges; i += 1) {
      for (let j = i + 1; j < nodes && count < maxEdges; j += 3) {
        const dx = shell[i * 3] - shell[j * 3]
        const dy = shell[i * 3 + 1] - shell[j * 3 + 1]
        const dz = shell[i * 3 + 2] - shell[j * 3 + 2]
        if (dx * dx + dy * dy + dz * dz < 0.28) {
          pairs.push(i, j)
          count++
        }
      }
    }

    return { patterns: [shell, lattice, helix], sizes, edges: pairs }
  }, [nodes, radius])

  // live positions, morphed every frame toward the active pattern
  const current = useMemo(() => patterns[0].slice(), [patterns])

  const pointGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(current, 3))
    g.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    return g
  }, [current, sizes])

  const edgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges.length * 3), 3))
    return g
  }, [edges])

  const edgeMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#3f7fe0', transparent: true, opacity: 0.28, toneMapped: false }),
    [],
  )

  const coreMat = useMemo(() => electricEnergy(2.2), [])
  const target = useRef(1)
  const lastSwitch = useRef(performance.now())

  useFrame((_, dt) => {
    if (!group.current) return
    const t = performance.now() * 0.001

    // gradually morph the network toward the active intelligence pattern
    const dst = patterns[target.current]
    const k = Math.min(1, dt * 1.4)
    let err = 0
    for (let i = 0; i < current.length; i++) {
      const v = current[i] + (dst[i] - current[i]) * k
      err += Math.abs(dst[i] - v)
      current[i] = v
    }

    if (points.current) {
      ;(points.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true
    }

    // rebuild synapse lines from the morphed positions
    const ea = edgeGeo.attributes.position as THREE.BufferAttribute
    const parr = ea.array as Float32Array
    for (let e = 0; e < edges.length; e++) {
      const idx = edges[e]
      parr[e * 3] = current[idx * 3]
      parr[e * 3 + 1] = current[idx * 3 + 1]
      parr[e * 3 + 2] = current[idx * 3 + 2]
    }
    ea.needsUpdate = true

    // once the morph has settled, hold, then advance to the next pattern
    const avg = err / (current.length / 3)
    const now = performance.now()
    if (avg < 0.006 && now - lastSwitch.current > HOLD_MS) {
      target.current = (target.current + 1) % patterns.length
      lastSwitch.current = now
    }

    // pointer follow + activation
    const px = pointer.x * 0.5
    const py = pointer.y * 0.35
    group.current.rotation.y += dt * (active ? 0.16 : 0.03)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -py, 0.05)
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, px * 0.2, 0.05)

    // nearby connections light up as the cursor moves
    edgeMat.opacity = 0.24 + Math.min(0.5, (Math.abs(pointer.x) + Math.abs(pointer.y)) * 0.45) + Math.sin(t * 2) * 0.04

    if (points.current) {
      const m = points.current.material as THREE.PointsMaterial
      m.size = 0.13 + Math.sin(t * 2.4) * 0.02
    }
    coreMat.emissiveIntensity = 1.8 + Math.sin(t * 3) * 0.6
  })

  return (
    <group ref={group}>
      <points ref={points} geometry={pointGeo}>
        <pointsMaterial
          map={glowTex}
          size={0.14}
          sizeAttenuation
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#8fc2ff"
          toneMapped={false}
        />
      </points>

      <lineSegments geometry={edgeGeo} material={edgeMat} />

      {/* innermost energy core */}
      <mesh>
        <icosahedronGeometry args={[0.42, 2]} />
        <primitive object={coreMat} attach="material" />
      </mesh>

      {/* rotating metallic rings */}
      {[
        [0, 0, 0],
        [Math.PI / 2, 0.4, 0],
        [0, Math.PI / 2, Math.PI / 3],
      ].map((r, i) => (
        <mesh key={i} rotation={r as [number, number, number]}>
          <torusGeometry args={[radius * (0.72 + i * 0.14), 0.02, 8, 64]} />
          <primitive object={titanium({ color: '#6c86b5', metalness: 1, roughness: 0.3 })} attach="material" />
        </mesh>
      ))}

      <pointLight color="#3f8cff" intensity={8} distance={12} />
    </group>
  )
}
