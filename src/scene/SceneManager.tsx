import { Suspense } from 'react'
import { useCinematic } from '@/lib/store'
import { AssemblyScene } from './scenes/AssemblyScene'
import { CityScene } from './scenes/CityScene'
import { ArenaScene } from './scenes/ArenaScene'
import { PortalScene } from './scenes/PortalScene'
import { LabScene } from './scenes/LabScene'
import { NeuralScene } from './scenes/NeuralScene'
import { PodiumScene } from './scenes/PodiumScene'
import { FinalScene } from './scenes/FinalScene'

/**
 * Renders exactly one cinematic scene for the active key.
 * A single persistent renderer drives every chapter (spec 05) — scenes are
 * swapped, never a second WebGL context.
 */
export function SceneManager() {
  const scene = useCinematic((s) => s.scene)

  return (
    <Suspense fallback={null}>
      {scene === 'assembly' && <AssemblyScene />}
      {scene === 'city' && <CityScene />}
      {scene === 'arena' && <ArenaScene />}
      {scene === 'portal' && <PortalScene />}
      {scene === 'lab' && <LabScene />}
      {scene === 'neural' && <NeuralScene />}
      {scene === 'podium' && <PodiumScene />}
      {scene === 'final' && <FinalScene />}
    </Suspense>
  )
}
