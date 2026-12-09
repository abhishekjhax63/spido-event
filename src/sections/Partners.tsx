// ============================================================
// Partner exhibition corridor (spec 18).
// Each partner sits in its own premium enclosure — metallic frame, smoked
// glass, controlled lighting and dimensional depth — with brand colour
// preserved. Placement mirrors each partner's declared role.
// ============================================================

import { PARTNERS } from '@/data/site'
import { PartnerMark } from '@/brand/PartnerMark'
import { MaskedText } from '@/ui/TextFX'

export function Partners() {
  return (
    <section id="partners" data-scene="neural" data-chapter="intelligence" className="sp-section sp-partners sp-vignette">
      <div className="section-shell">
        <span className="sp-label">Exhibition Corridor</span>
        <h2 className="sp-head__title sp-display" style={{ marginTop: 12 }}>
          BACKED BY THE BUILDERS.
        </h2>
        <MaskedText
          as="p"
          className="sp-head__lead"
          lines={['The organisations powering the arena, the lab and the intelligence layer.']}
        />

        <div className="sp-corridor">
          {PARTNERS.map((p) => (
            <article key={p.id} className="sp-frame" style={{ ['--brand' as string]: p.brand }}>
              <span className="sp-frame__domain">{p.domain}</span>
              <div className="sp-frame__enclosure">
                <PartnerMark partner={p} />
              </div>
              <div>
                <div className="sp-frame__role">{p.role}</div>
                <div className="sp-frame__name">{p.name}</div>
              </div>
              <p className="sp-frame__note">{p.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
