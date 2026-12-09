// Tension-based spider-web cables in 3D (spec 08).
// Each strand is a sagging quadratic cable that vibrates and responds to
// a "tension" value (raised when the character shoots / lands).

import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'

export type Strand = {
  from: [number, number, number]
  to: [number, number, number]
  sag?: number
  phase?: number
}

const SEG = 26

type Props = {
  strands: Strand[]
  color?: string
  /** 0..1 extra tension (release/vibration amount) */
  tension?: number
  opacity?: number
}

function StrandLine({
  strand,
  color,
  opacity,
  tension,
}: {
  strand: Strand
  color: string
  opacity: number
  tension: number
}) {
  const { line, base } = useMemo(() => {
    const from = new THREE.Vector3(...strand.from)
    const to = new THREE.Vector3(...strand.to)
    const mid = from.clone().add(to).multiplyScalar(0.5)
    mid.y -= strand.sag ?? 1.6
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
    const base = curve.getPoints(SEG)
    const geometry = new THREE.BufferGeometry().setFromPoints(base)
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      toneMapped: false,
    })
    const line = new THREE.Line(geometry, material)
    line.frustumCulled = false
    return { line, base }
  }, [strand, color, opacity])

  useFrame(() => {
    const attr = line.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const t = performance.now() * 0.001
    const phase = strand.phase ?? 0
    for (let i = 0; i <= SEG; i++) {
      const w = Math.sin((i / SEG) * Math.PI) // max sway at the middle
      const off = Math.sin(t * (2.4 + tension * 6) + i * 0.5 + phase) * 0.06 * w * (0.4 + tension)
      arr[i * 3] = base[i].x + off
      arr[i * 3 + 1] = base[i].y + off * 0.6
      arr[i * 3 + 2] = base[i].z + off * 0.3
    }
    attr.needsUpdate = true
  })

  return <primitive object={line} />
}

export function WebStrands({ strands, color = '#dfe6f2', tension = 0, opacity = 0.5 }: Props) {
  return (
    <group>
      {strands.map((s, i) => (
        <StrandLine key={i} strand={s} color={color} opacity={opacity} tension={tension} />
      ))}
    </group>
  )
}

// scratch objects reused every frame so the attached strand allocates nothing
const _end = new THREE.Vector3()
const _mid = new THREE.Vector3()
const _anchor = new THREE.Vector3()

/**
 * A tension cable that stays anchored to a fixed point but tracks a moving
 * target (the character). Used when the hero shoots / swings so the web
 * always extends toward a believable attachment point (spec 08).
 */
export function AttachedStrand({
  anchor,
  target,
  color = '#dfe6f2',
  opacity = 0.55,
  sag = 0.7,
}: {
  anchor: [number, number, number]
  target: { current: THREE.Object3D | null }
  color?: string
  opacity?: number
  sag?: number
}) {
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3))
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity, toneMapped: false })
    const l = new THREE.Line(geometry, material)
    l.frustumCulled = false
    return l
  }, [color, opacity])

  useFrame(() => {
    const t = target.current
    if (!t) return
    t.getWorldPosition(_end)
    _anchor.set(anchor[0], anchor[1], anchor[2])
    _mid.copy(_anchor).add(_end).multiplyScalar(0.5)
    _mid.y -= sag
    const arr = line.geometry.attributes.position.array as Float32Array
    const t0 = performance.now() * 0.001
    const S = SEG
    for (let i = 0; i <= S; i++) {
      const u = i / S
      const w = Math.sin(u * Math.PI)
      const off = Math.sin(t0 * 3 + i * 0.5) * 0.05 * w
      const px = (1 - u) * (1 - u) * _anchor.x + 2 * (1 - u) * u * _mid.x + u * u * _end.x
      const py = (1 - u) * (1 - u) * _anchor.y + 2 * (1 - u) * u * _mid.y + u * u * _end.y
      const pz = (1 - u) * (1 - u) * _anchor.z + 2 * (1 - u) * u * _mid.z + u * u * _end.z
      arr[i * 3] = px + off
      arr[i * 3 + 1] = py + off * 0.5
      arr[i * 3 + 2] = pz
    }
    line.geometry.attributes.position.needsUpdate = true
  })

  return <primitive object={line} />
}
