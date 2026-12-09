// Loader — mechanical spider assembly (spec 06).
// Camera orbits while eight legs lock onto the core, energy floods the
// engraved web pattern and the spider activates. As the sequence resolves
// the spider jumps toward the viewer and a web shoots out at the camera
// before the DOM layer fires the web-shaped homepage transition.

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Atmosphere } from '../lib/Atmosphere'
import { Spider } from '../objects/Spider'
import { Particles } from '../objects/Particles'
import { useCinematic } from '@/lib/store'

/** A web strand that shoots from the core out toward the camera (spec 06). */
function CamWeb({ progress }: { progress: number }) {
  const camera = useThree((s) => s.camera)
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3))
    const m = new THREE.LineBasicMaterial({
      color: '#e7ecf6',
      transparent: true,
      opacity: 0,
      toneMapped: false,
    })
    const l = new THREE.Line(g, m)
    l.frustumCulled = false
    return l
  }, [])

  useFrame(() => {
    const grow = Math.min(1, Math.max(0, (progress - 0.55) / 0.45))
    const len = grow * 7
    const dir = camera.position.clone().normalize()
    const pos = line.geometry.attributes.position as THREE.BufferAttribute
    pos.setXYZ(0, 0, 0.3, 0)
    pos.setXYZ(1, dir.x * len, 0.3 + dir.y * len, dir.z * len)
    pos.needsUpdate = true
    ;(line.material as THREE.LineBasicMaterial).opacity = Math.min(0.6, grow * 0.9)
  })

  return <primitive object={line} />
}

export function AssemblyScene() {
  const progress = useCinematic((s) => s.loadProgress)
  const activated = useCinematic((s) => s.entered)
  const camera = useThree((s) => s.camera)
  const angle = useRef(0.4)
  const spider = useRef<THREE.Group>(null)

  useFrame((_, dt) => {
    angle.current += dt * 0.22
    const r = THREE.MathUtils.lerp(7.4, 5.2, progress)
    camera.position.set(Math.cos(angle.current) * r, 1.5 + progress * 0.6, Math.sin(angle.current) * r)
    camera.lookAt(0, 0.2, 0)

    // final beat: the spider jumps toward the viewer (spec 06)
    if (spider.current) {
      const jump = Math.min(1, Math.max(0, (progress - 0.82) / 0.18))
      const e = jump * jump
      const dir = camera.position.clone().normalize()
      spider.current.position.copy(dir).multiplyScalar(e * r * 0.7)
      spider.current.scale.setScalar(1 + e * 0.5)
    }
  })

  return (
    <group>
      <Atmosphere color="#030407" density={0.03} />
      <ambientLight intensity={0.18} color="#2a3350" />
      <spotLight position={[4, 8, 6]} angle={0.6} penumbra={0.9} intensity={20} color="#e50932" distance={30} />
      <pointLight position={[-5, 2, -4]} intensity={5} color="#185adb" distance={18} />

      <group ref={spider}>
        <Spider progress={progress} state={activated ? 'walk' : progress >= 1 ? 'idle' : 'assemble'} scale={1.35} energy={0.5 + progress * 0.5} />
      </group>

      <CamWeb progress={progress} />

      <Particles count={700} area={14} height={12} mode="embers" color="#ff7a3c" size={0.06} />
    </group>
  )
}
