// ============================================================
// Chapter 04 — THE INTELLIGENCE / AI Masterclass (spec 17).
// An interactive neural core dominates the right of the frame while the
// information panel sits beside it. Speakers and timings are not invented.
// ============================================================

import { PARTNERS } from '@/data/site'
import { SplitText } from '@/ui/TextFX'

const AWS = PARTNERS.find((p) => p.id === 'aws')!
const FIREBLAZE = PARTNERS.find((p) => p.id === 'fireblaze')!

const CARDS = [
  { title: 'Interactive Neural Core', copy: 'Move your cursor to activate nearby neural pathways.' },
  { title: 'Speakers', copy: 'Announcing Soon' },
  { title: 'Timings', copy: 'Announcing Soon' },
  { title: 'Format', copy: 'Live technical masterclass & AI demonstration' },
]

export function AIMasterclass() {
  return (
    <section data-scene="neural" data-chapter="intelligence" className="sp-section sp-ai sp-vignette">
      <div className="section-shell">
        <div className="sp-ai__layout">
          <div className="sp-ai__panel">
            <span className="sp-chapter">
              <b>04</b> THE INTELLIGENCE <span className="sp-chapter__rule" />
            </span>
            <h2 className="sp-head__title sp-display">
              AI
              <br />
              MASTERCLASS
            </h2>
            <p className="sp-head__lead">
              A living neural core of thousands of connected points. Pathways fire under your
              cursor and the network reshapes itself between abstract patterns of intelligence.
            </p>

            <div className="sp-ai__stat">
              {CARDS.map((c) => (
                <div key={c.title} className="sp-ai__card">
                  <b>{c.title}</b>
                  <span>{c.copy}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', marginTop: 10 }}>
              <div>
                <span className="sp-featured__label">Technology</span>
                <div style={{ color: AWS.brand, fontFamily: "'Chakra Petch', sans-serif", fontSize: '1.2rem' }}>
                  {AWS.name}
                </div>
              </div>
              <div>
                <span className="sp-featured__label">AI &amp; Learning</span>
                <div style={{ color: FIREBLAZE.brand, fontFamily: "'Chakra Petch', sans-serif", fontSize: '1.2rem' }}>
                  {FIREBLAZE.name}
                </div>
              </div>
            </div>
            <span style={{ fontSize: '0.72rem', color: '#6f7686' }}>
              Partner placements subject to approval.
            </span>
          </div>

          {/* right column intentionally left open so the 3D core reads through */}
          <div aria-hidden="true" />
        </div>

        <SplitText
          as="p"
          className="sp-ai__core-caption"
          text="THE NETWORK IS LISTENING"
          stagger={0.04}
        />
      </div>
    </section>
  )
}
