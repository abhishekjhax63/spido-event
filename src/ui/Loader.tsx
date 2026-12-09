// ============================================================
// Extreme loading sequence — DOM overlay (spec 06).
// The 3D mechanical spider assembly itself plays in AssemblyScene
// behind this layer. Here we track REAL asset-load progress, drive the
// progress bar, raise the enormous SPIDO / EVENT wordmark as the spider
// activates, then fire a web-shaped reveal into the homepage.
// Short + skippable.
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'
import { ASSETS } from '@/lib/assets'
import { setState, useCinematic } from '@/lib/store'
import { Wordmark } from '@/brand/Wordmark'
import { playEnergy } from '@/lib/audio'

const MIN_MS = 2400
const STAGES = ['INITIALISING', 'ASSEMBLING ARMATURE', 'CHARGING WEB', 'READY']

/** Radial web that flies toward the camera as the homepage is revealed. */
function WebReveal({ open }: { open: boolean }) {
  const spokes = 16
  const rings = 5
  const cx = 50
  const cy = 50
  const R = 80
  const paths: string[] = []
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2
    paths.push(`M${cx} ${cy}L${(cx + Math.cos(a) * R).toFixed(2)} ${(cy + Math.sin(a) * R).toFixed(2)}`)
  }
  for (let r = 1; r <= rings; r++) {
    const rad = (r / rings) * R
    let d = `M${(cx + rad).toFixed(2)} ${cy}`
    for (let i = 1; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2
      d += `L${(cx + Math.cos(a) * rad).toFixed(2)} ${(cy + Math.sin(a) * rad).toFixed(2)}`
    }
    paths.push(d + 'Z')
  }
  return (
    <svg
      className={clsx('sp-loader__web', open && 'is-open')}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}

export function Loader() {
  const entered = useCinematic((s) => s.entered)
  const [display, setDisplay] = useState(0)
  const [hidden, setHidden] = useState(false)
  const releasingRef = useRef(false)

  // real asset preloading with a smoothed, minimum-duration progress curve
  useEffect(() => {
    let target = 0
    let current = 0
    let raf = 0
    let cancelled = false
    const start = performance.now()

    const sources = ASSETS.filter((a) => a.kind === 'image' && a.status === 'ready').map((a) => a.src)
    const video = ASSETS.find((a) => a.kind === 'video' && a.status === 'ready')
    const total = sources.length + (video ? 1 : 0)
    let loaded = 0
    // keep probe media elements referenced and release them deliberately, so a
    // detached fetch is never garbage-collected mid-load (avoids ERR_ABORTED)
    const probes: HTMLVideoElement[] = []

    const releaseProbe = (v: HTMLVideoElement) => {
      v.removeAttribute('src')
      try {
        v.load()
      } catch {
        /* ignore */
      }
    }

    const bump = () => {
      loaded += 1
      target = total > 0 ? Math.min(1, loaded / total) : 1
    }

    sources.forEach((src) => {
      const img = new Image()
      img.onload = bump
      img.onerror = bump
      img.src = src
    })
    if (video) {
      const v = document.createElement('video')
      let settled = false
      const settle = () => {
        if (settled) return
        settled = true
        bump()
        releaseProbe(v)
      }
      v.onloadeddata = settle
      v.onerror = settle
      v.preload = 'metadata'
      v.src = video.src
      probes.push(v)
    } else {
      target = 1
    }

    const release = () => {
      if (releasingRef.current) return
      releasingRef.current = true
      setState({ entered: true })
      playEnergy()
      window.setTimeout(() => setHidden(true), 1100)
    }

    const tick = () => {
      if (cancelled) return
      const elapsed = performance.now() - start
      const timeFloor = Math.min(1, elapsed / MIN_MS)
      current += (target - current) * 0.07
      // smoothed asset progress, clamped to a minimum-duration ramp so the
      // assembly always reads correctly even when assets load instantly
      const value = Math.min(current, timeFloor)
      setDisplay(value)
      setState({ loadProgress: value })
      if (value >= 0.999 && !releasingRef.current) {
        window.setTimeout(release, 620)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      probes.forEach(releaseProbe)
    }
  }, [])

  // hold the page still while the assembly plays (spec 06)
  useEffect(() => {
    const root = document.documentElement
    if (entered) root.classList.remove('sp-loading')
    else root.classList.add('sp-loading')
    return () => root.classList.remove('sp-loading')
  }, [entered])

  // ensure anyone can skip straight in
  const skip = () => {
    setState({ loadProgress: 1, entered: true })
    setHidden(true)
  }

  if (hidden) return null

  const pct = Math.round(display * 100)
  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor(display * STAGES.length))]
  const showWord = display > 0.52

  return (
    <div
      className="sp-loader grain"
      style={{
        opacity: entered ? 0 : 1,
        transition: 'opacity 1s ease',
        pointerEvents: entered ? 'none' : 'auto',
      }}
      aria-live="polite"
      aria-busy={!entered}
    >
      {/* the 3D mechanical spider assembles on the canvas BEHIND this layer —
          the overlay is translucent so that assembly is the star (spec 06).
          Here we only raise the SPIDO / EVENT wordmark once it activates. */}
      <div className="sp-loader__stage">
        <div className={clsx('sp-loader__word', showWord && 'is-in')} aria-hidden="true">
          <Wordmark scale={0.95} as="div" />
        </div>
      </div>

      <div className="sp-loader__bar">
        <div className="sp-loader__fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="sp-loader__meta">
        <span>{stage}</span>
        <span>{pct}%</span>
      </div>

      <button className="sp-loader__skip" onClick={skip}>
        Skip Intro
      </button>

      <WebReveal open={entered} />
    </div>
  )
}
