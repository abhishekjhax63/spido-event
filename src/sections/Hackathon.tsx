// ============================================================
// Chapter 03 → innovation lab — E-COMMERCE HACKATHON (spec 15 + 16).
// Three connected futuristic environments joined by an animated energy
// cable, not three interchangeable cards.
// ============================================================

import { HACKATHON_FACTS, HACKATHON_ROUNDS, PARTNERS } from '@/data/site'
import { CinematicButton } from '@/ui/CinematicButton'
import { SweepHeadline } from '@/ui/TextFX'
import { scrollToId } from '@/lib/useSmoothScroll'

const BUYHATKE = PARTNERS.find((p) => p.id === 'buyhatke')!

export function Hackathon() {
  return (
    <section data-scene="lab" data-chapter="portal" className="sp-section sp-hack sp-vignette">
      <div className="section-shell">
        <div className="sp-arena__marquee">
          <span className="sp-arena__day" style={{ WebkitTextStrokeColor: 'rgba(24,90,219,0.7)' }}>
            DAY 02
          </span>
          <div>
            <span className="sp-label" data-accent="electric">
              E-Commerce Hackathon
            </span>
            <SweepHeadline>
              <h2 className="sp-hack__headline">BUILD WHAT DOESN'T EXIST YET.</h2>
            </SweepHeadline>
          </div>
        </div>

        <div className="sp-hack__worlds">
          <span className="sp-hack__connector" aria-hidden="true" />
          {HACKATHON_ROUNDS.map((r) => (
            <article key={r.id} className="sp-world">
              <span className="sp-world__no">{r.label}</span>
              <h3 className="sp-world__title">{r.title}</h3>
              <p className="sp-world__copy">{r.copy}</p>
              <div className="sp-world__glyph" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <i key={i} style={{ ['--d' as string]: `${i * 0.12}s` }} />
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="sp-hack__facts">
          {HACKATHON_FACTS.map((f) => (
            <span key={f} className="sp-perk">
              {f}
            </span>
          ))}
        </div>

        <div className="sp-featured" style={{ borderLeftColor: BUYHATKE.brand }}>
          <span className="sp-featured__label">Hackathon Partner</span>
          <span className="sp-featured__name" style={{ color: BUYHATKE.brand }}>
            {BUYHATKE.name}
          </span>
          <span className="sp-featured__note">{BUYHATKE.note} · subject to approval</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', marginTop: 30 }}>
          <CinematicButton web variant="primary" onClick={() => scrollToId('register')}>
            Register Your Team
          </CinematicButton>
          <span style={{ fontSize: '0.78rem', color: '#8a92a1' }}>
            Registration fee &amp; team size announcing soon.
          </span>
        </div>
      </div>
    </section>
  )
}
