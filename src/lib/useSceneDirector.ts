import { useEffect } from 'react'
import { setState, type SceneKey } from './store'

/**
 * Single scene director (spec 05).
 * Watches every `[data-scene]` section, decides which one dominates the
 * viewport and feeds scene key + chapter + local progress into the store,
 * which the persistent 3D canvas reads. One scroll authority only.
 */
export function useSceneDirector(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    let raf = 0
    let sections: HTMLElement[] = []

    const collect = () => {
      sections = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]')).filter(
        (el) => el.dataset.scene,
      )
    }

    const compute = () => {
      raf = 0
      const vh = window.innerHeight
      const center = vh * 0.5
      let best: { el: HTMLElement; score: number; progress: number } | null = null

      for (const el of sections) {
        const r = el.getBoundingClientRect()
        if (r.bottom < 0 || r.top > vh) continue
        const localCenter = r.top + r.height * 0.5
        const score = 1 - Math.min(1, Math.abs(localCenter - center) / vh)
        const progress = Math.min(1, Math.max(0, (center - r.top) / Math.max(1, r.height)))
        if (!best || score > best.score) best = { el, score, progress }
      }

      if (best) {
        setState({
          scene: best.el.dataset.scene as SceneKey,
          chapter: best.el.dataset.chapter ?? '',
          sceneProgress: best.progress,
        })
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }

    collect()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const mo = new MutationObserver(collect)
    mo.observe(document.body, { childList: true, subtree: true })
    compute()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      mo.disconnect()
    }
  }, [enabled])
}
