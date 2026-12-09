// ============================================================
// Grand cinematic ending (spec 29).
// The rooftop, the city receding, web strands drawn from the corners into
// the emblem and an enormous SPIDO lockup assembling behind the character.
// ============================================================

import { SITE } from '@/data/site'
import { Wordmark } from '@/brand/Wordmark'
import { SpiderEmblem } from '@/brand/SpiderEmblem'
import { CinematicButton } from '@/ui/CinematicButton'
import { scrollToId } from '@/lib/useSmoothScroll'

const WEB = [
  ['0,0', '50%,50%'],
  ['50%,0', '50%,50%'],
  ['100%,0', '50%,50%'],
  ['0,50%', '50%,50%'],
  ['100%,50%', '50%,50%'],
  ['0,100%', '50%,50%'],
  ['50%,100%', '50%,50%'],
  ['100%,100%', '50%,50%'],
] as const

export function Ending() {
  return (
    <section className="sp-section sp-ending sp-vignette">
      <svg className="sp-ending__web" preserveAspectRatio="none" aria-hidden="true">
        {WEB.map(([a, b], i) => (
          <line key={i} x1={a.split(',')[0]} y1={a.split(',')[1]} x2={b.split(',')[0]} y2={b.split(',')[1]} />
        ))}
      </svg>

      <div className="section-shell" style={{ position: 'relative', zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SpiderEmblem size={78} animate />
        <div style={{ marginTop: 26, width: '100%' }}>
          <Wordmark scale={1.15} />
        </div>
        <p className="sp-ending__title" style={{ marginTop: 26 }}>
          {SITE.ending}
        </p>
        <div className="sp-ending__cta">
          <CinematicButton web variant="primary" size="lg" onClick={() => scrollToId('register')}>
            Register Now
          </CinematicButton>
        </div>
      </div>
    </section>
  )
}
