// ============================================================
// Lenis smooth scroll, wired into GSAP ScrollTrigger so there is
// a single scroll authority (spec 27: no conflicting scroll engines).
// ============================================================

import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { setState } from './store'
import { getQuality } from './quality'

export function useSmoothScroll(enabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (!enabled) return
    const { reducedMotion } = getQuality()

    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.05,
      smoothWheel: !reducedMotion,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      lerp: reducedMotion ? 1 : 0.09,
    })
    lenisRef.current = lenis

    lenis.on('scroll', (e: { scroll: number; limit: number }) => {
      const progress = e.limit > 0 ? e.scroll / e.limit : 0
      setState({ scroll: Math.min(1, Math.max(0, progress)) })
      ScrollTrigger.update()
    })

    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // expose for anchor navigation
    ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
      delete (window as unknown as { __lenis?: Lenis }).__lenis
    }
  }, [enabled])

  return lenisRef
}

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis
  if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.2 })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
