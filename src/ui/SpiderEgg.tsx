// ============================================================
// Easter egg (spec 28): a tiny mechanical spider that occasionally
// scuttles across a lower corner of the viewport. Purely decorative —
// pointer-events:none, never blocks the DOM layer, disabled for
// reduced-motion + touch-critical layouts, and silent.
// ============================================================

import { useEffect, useState } from 'react'
import { useCinematic } from '@/lib/store'
import { getQuality } from '@/lib/quality'

const MIN_DELAY = 42000
const MAX_DELAY = 96000

export function SpiderEgg() {
  const entered = useCinematic((s) => s.entered)
  const [crawling, setCrawling] = useState(false)

  useEffect(() => {
    const q = getQuality()
    if (!entered || q.reducedMotion || q.tier === 'low') return

    let initT = 0
    let hideT = 0
    let showT = 0
    let cancelled = false

    const schedule = () => {
      const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY)
      showT = window.setTimeout(() => {
        if (cancelled) return
        setCrawling(true)
        // one full crossing of the CSS animation, then rest again
        hideT = window.setTimeout(() => {
          if (cancelled) return
          setCrawling(false)
          schedule()
        }, 14000)
      }, delay)
    }

    initT = window.setTimeout(schedule, 6000)
    return () => {
      cancelled = true
      window.clearTimeout(initT)
      window.clearTimeout(showT)
      window.clearTimeout(hideT)
    }
  }, [entered])

  return (
    <div
      className={`sp-egg-spider ${crawling ? 'is-crawling' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 80" width="64" height="44" fill="none">
        <g className="sp-egg-spider__legs" stroke="#a7b1c2" strokeWidth="2.4" strokeLinecap="round">
          <path d="M46 40 L24 24" />
          <path d="M44 46 L18 44" />
          <path d="M46 52 L24 64" />
          <path d="M58 54 L40 72" />
          <path d="M74 40 L96 24" />
          <path d="M76 46 L102 44" />
          <path d="M74 52 L96 64" />
          <path d="M62 54 L80 72" />
        </g>
        <ellipse cx="60" cy="48" rx="15" ry="11" fill="#0c0e14" stroke="#e50932" strokeWidth="1.6" />
        <circle cx="60" cy="37" r="8" fill="#0c0e14" stroke="#a7b1c2" strokeWidth="1.6" />
        <circle cx="57" cy="36" r="1.7" fill="#185adb" />
        <circle cx="63" cy="36" r="1.7" fill="#185adb" />
        <path d="M55 31 L52 26M65 31 L68 26" stroke="#a7b1c2" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
  )
}
