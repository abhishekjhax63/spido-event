// ============================================================
// GSAP registration + shared cinematic easings (single place so
// we never double-register plugins or mix conflicting scroll engines).
// ============================================================

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let registered = false
export function initGsap() {
  if (registered) return gsap
  gsap.registerPlugin(ScrollTrigger)
  gsap.defaults({ ease: 'power3.out', duration: 0.9 })
  registered = true
  return gsap
}

export const EASE = {
  cinematic: 'power3.inOut',
  metal: 'power4.out',
  spring: 'elastic.out(1, 0.55)',
  snap: 'expo.out',
} as const

export { gsap, ScrollTrigger }
