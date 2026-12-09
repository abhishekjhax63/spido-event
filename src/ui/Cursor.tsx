// ============================================================
// Custom cursor (spec 24).
// A subtle futuristic targeting reticle with a web-shaped outline
// near interactive elements. Desktop + capable devices only; disabled
// on touch, when reduced-motion is requested, or by user preference.
// The native cursor is only hidden once the replacement is running.
// ============================================================

import { useEffect, useRef } from 'react'
import { getQuality } from '@/lib/quality'
import { setState, useCinematic } from '@/lib/store'

export function Cursor() {
  const enabled = useCinematic((s) => s.cursorEnabled)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const q = getQuality()
    // never replace the cursor on touch devices
    const isTouch = window.matchMedia('(hover: none)').matches
    if (!enabled || !q.enableCursor || isTouch) {
      document.body.classList.remove('spido-custom-cursor')
      return
    }

    const root = rootRef.current
    if (!root) return

    document.body.classList.add('spido-custom-cursor')

    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let rx = x
    let ry = y
    let raf = 0
    let visible = false

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!visible) {
        visible = true
        root.classList.remove('is-hidden')
      }
      const target = e.target as HTMLElement | null
      const interactive = target?.closest(
        'a, button, [role="button"], input, select, textarea, .sp-magnetic, [data-cursor]',
      )
      root.classList.toggle('is-hot', Boolean(interactive))
      const webTarget = target?.closest('[data-cursor="web"], .sp-magnetic, .sp-btn--primary')
      root.classList.toggle('is-web', Boolean(webTarget))
    }

    const onLeave = () => {
      visible = false
      root.classList.add('is-hidden')
    }

    const onDown = () => root.classList.add('is-hot')
    const loop = () => {
      // ring trails the dot with a damped follow for a targeting feel
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      document.body.classList.remove('spido-custom-cursor')
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div ref={rootRef} className="sp-cursor is-hidden" aria-hidden="true">
      <span className="sp-cursor__web" />
      <span className="sp-cursor__ring" />
      <span className="sp-cursor__dot" />
    </div>
  )
}

/**
 * User control to disable the custom cursor (spec 24).
 * Hidden on touch devices, where the custom cursor never runs anyway.
 */
export function CursorToggle() {
  const enabled = useCinematic((s) => s.cursorEnabled)
  const isTouch = window.matchMedia('(hover: none)').matches
  if (isTouch || !getQuality().enableCursor) return null

  return (
    <button
      type="button"
      className="sp-sound"
      data-on={enabled}
      aria-pressed={enabled}
      aria-label={enabled ? 'Disable custom cursor' : 'Enable custom cursor'}
      title={enabled ? 'Cursor effects on' : 'Cursor effects off'}
      onClick={() => setState({ cursorEnabled: !enabled })}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M3 2l5.2 12 1.6-4.4L14 8z" fill="currentColor" />
        {!enabled && (
          <path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}
