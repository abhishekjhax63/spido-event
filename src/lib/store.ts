// ============================================================
// Tiny dependency-free global store (avoids an extra dep).
// Used for cinematic state: active chapter, loader progress,
// scroll progress, sound + cursor preferences.
// ============================================================

import { useSyncExternalStore } from 'react'

export type CinematicState = {
  /** 0..1 overall page scroll progress */
  scroll: number
  /** active cinematic chapter id */
  chapter: string
  /** active scene key rendered by the persistent scene controller */
  scene: SceneKey
  /** 0..1 progress through the active section (drives the 3D scene) */
  sceneProgress: number
  /** loader progress 0..1 (real asset progress) */
  loadProgress: number
  /** loader finished + user entered */
  entered: boolean
  sound: boolean
  cursorEnabled: boolean
  /** active game selection in the console-style selector */
  activeGame: 'freefire' | 'bgmi'
  /** mobile nav open */
  menuOpen: boolean
}

export type SceneKey =
  | 'assembly'
  | 'city'
  | 'arena'
  | 'portal'
  | 'lab'
  | 'neural'
  | 'podium'
  | 'final'

const initial: CinematicState = {
  scroll: 0,
  chapter: 'arrival',
  scene: 'assembly',
  sceneProgress: 0,
  loadProgress: 0,
  entered: false,
  sound: false,
  cursorEnabled: true,
  activeGame: 'freefire',
  menuOpen: false,
}

let state = initial
const listeners = new Set<() => void>()

export function getState() {
  return state
}

export function setState(patch: Partial<CinematicState>) {
  let changed = false
  for (const k in patch) {
    const key = k as keyof CinematicState
    if (state[key] !== patch[key]) {
      changed = true
      break
    }
  }
  if (!changed) return
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useCinematic<T>(selector: (s: CinematicState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initial),
  )
}
