import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'

/** Per-scene atmospheric fog. Kept in one place so the whole universe
 *  shares one cinematic depth language (spec 04). */
export function Atmosphere({ color = '#030407', density = 0.02 }: { color?: string; density?: number }) {
  const scene = useThree((s) => s.scene)

  useEffect(() => {
    const prev = scene.fog
    scene.fog = new THREE.FogExp2(new THREE.Color(color), density)
    return () => {
      scene.fog = prev
    }
  }, [scene, color, density])

  return null
}
