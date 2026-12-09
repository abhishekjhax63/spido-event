// ============================================================
// Chapters 03 — THE PORTAL (spec 10 + 14).
// The character strikes a transparent barrier: cracks branch out, the 3D
// shards separate and the rings of the multiverse portal assemble while
// the environment turns from crimson to electric blue.
// Overlay is decorative and never blocks scroll or interaction.
// ============================================================

import { useEffect, useMemo, useRef } from 'react'
import { playEnergy } from '@/lib/audio'
import { getQuality } from '@/lib/quality'

const W = 500
const H = 500

function buildCracks(): string[] {
  const cx = W / 2
  const cy = H / 2
  const paths: string[] = []
  const branches = 11
  // deterministic pseudo-random so the pattern is stable between renders
  let seed = 7
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  for (let i = 0; i < branches; i++) {
    const a = (i / branches) * Math.PI * 2 + rnd() * 0.3
    let x = cx
    let y = cy
    let d = `M${cx},${cy}`
    const steps = 3 + Math.floor(rnd() * 3)
    for (let s = 0; s < steps; s++) {
      const len = 34 + rnd() * 62
      const aa = a + (rnd() - 0.5) * 0.9
      x += Math.cos(aa) * len
      y += Math.sin(aa) * len
      d += ` L${x.toFixed(1)},${y.toFixed(1)}`
      // side branch
      if (rnd() > 0.55) {
        const ba = aa + (rnd() > 0.5 ? 1 : -1) * (0.5 + rnd() * 0.6)
        const bl = 22 + rnd() * 46
        const bx = x + Math.cos(ba) * bl
        const by = y + Math.sin(ba) * bl
        paths.push(`M${x.toFixed(1)},${y.toFixed(1)} L${bx.toFixed(1)},${by.toFixed(1)}`)
      }
    }
    paths.push(d)
  }
  return paths
}

export function PortalTransition() {
  const sectionRef = useRef<HTMLElement>(null)
  const cracks = useMemo(buildCracks, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || getQuality().reducedMotion) return
    let fired = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !fired) {
          fired = true
          el.classList.add('is-shattered')
          window.setTimeout(() => playEnergy(), 400)
        }
      },
      { threshold: 0.42 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      data-scene="portal"
      data-chapter="portal"
      className="sp-section sp-portal sp-vignette"
    >
      <svg className="sp-portal__cracks" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        {cracks.map((d, i) => (
          <path key={i} d={d} style={{ ['--d' as string]: `${i * 0.045}s` }} />
        ))}
      </svg>

      <div className="sp-portal__inner section-shell">
        <span className="sp-chapter">
          <b>03</b> THE PORTAL <span className="sp-chapter__rule" />
        </span>
        <h2 className="sp-portal__title" style={{ marginTop: 16 }}>
          STEP THROUGH
          <br />
          THE MULTIVERSE
        </h2>
        <p className="sp-portal__sub">The barrier shatters · the arena becomes a laboratory</p>
      </div>
    </section>
  )
}
