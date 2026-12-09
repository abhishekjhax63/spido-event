import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

/** Smoothly dollies the shared camera toward a scene target with pointer parallax. */
export function CameraDolly({
  position,
  target = [0, 0, 0],
  parallax = 0.6,
  lambda = 1.6,
}: {
  position: [number, number, number]
  target?: [number, number, number]
  parallax?: number
  lambda?: number
}) {
  const camera = useThree((s) => s.camera)
  const pointer = useThree((s) => s.pointer)
  const look = useRef(new THREE.Vector3(...target))
  const desired = useRef(new THREE.Vector3(...position))

  useFrame((_, dt) => {
    desired.current.set(
      position[0] + pointer.x * parallax,
      position[1] + pointer.y * parallax * 0.6,
      position[2],
    )
    camera.position.lerp(desired.current, 1 - Math.exp(-lambda * dt))
    look.current.lerp(new THREE.Vector3(...target), 1 - Math.exp(-lambda * dt))
    camera.lookAt(look.current)
  })

  return null
}
