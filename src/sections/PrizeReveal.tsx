// ============================================================
// ₹10 Lakh championship reveal (spec 13).
// The 3D floor splits and a mechanical platform raises a golden trophy;
// here the amount assembles from metallic digits and the path to the
// state-level championship is stated honestly.
// ============================================================

import { SITE } from '@/data/site'
import { SplitText } from '@/ui/TextFX'

export function PrizeReveal() {
  return (
    <section data-scene="podium" data-chapter="battle" className="sp-section sp-prize sp-vignette">
      <div className="section-shell">
        <span className="sp-label" data-accent="crimson">
          Championship Reveal
        </span>

        <SplitText
          as="div"
          className="sp-prize__mound"
          text={SITE.prizeHeadline}
          stagger={0.06}
        />
        <p className="sp-prize__label" style={{ marginTop: 12 }}>
          {SITE.prizeLabel}
        </p>

        <div className="sp-prize__path">
          <span className="sp-prize__step">SPIDO CAMPUS CHAMPIONSHIP</span>
          <span className="sp-prize__arrow" aria-hidden="true">
            →
          </span>
          <span className="sp-prize__step" data-rank="01">
            RANK 01
          </span>
          <span className="sp-prize__arrow" aria-hidden="true">
            →
          </span>
          <span className="sp-prize__step" data-state="true">
            STATE-LEVEL CHAMPIONSHIP
          </span>
        </div>

        <p className="sp-prize__disclaimer">{SITE.prizeDisclaimer}</p>
      </div>
    </section>
  )
}
