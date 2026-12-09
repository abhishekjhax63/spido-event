import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { getQuality } from '@/lib/quality'
import { SceneManager } from './SceneManager'

/**
 * The one and only WebGL surface for the whole site (spec 05 / 27).
 * Fixed behind the DOM, transparent so the environment plates show through.
 */
export function SceneCanvas() {
  const q = getQuality()

  return (
    <div className="sp-canvas-layer" aria-hidden="true">
      <Canvas
        dpr={q.dpr}
        gl={{
          antialias: q.tier !== 'low',
          powerPreference: 'high-performance',
          alpha: true,
          stencil: false,
          preserveDrawingBuffer: false,
        }}
        camera={{ fov: 42, position: [0, 2, 12], near: 0.1, far: 400 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.shadowMap.enabled = false
        }}
      >
        <SceneManager />
      </Canvas>
    </div>
  )
}
