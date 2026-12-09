// ============================================================
// Trailer-style footer (spec 29).
// ============================================================

import { SITE } from '@/data/site'
import { SpiderEmblem } from '@/brand/SpiderEmblem'
import { scrollToId } from '@/lib/useSmoothScroll'

export function Footer() {
  return (
    <footer className="sp-footer">
      <div className="sp-footer__grid">
        <div>
          <div className="sp-footer__brand">
            <SpiderEmblem size={40} animate={false} rings={false} />
            <div>
              <div className="sp-footer__title text-metal">SPIDO</div>
              <div className="sp-footer__sub">EVENT</div>
            </div>
          </div>
          <p style={{ marginTop: 18, color: '#8a92a1', fontSize: '0.86rem', lineHeight: 1.6, maxWidth: '42ch' }}>
            {SITE.kind} at {SITE.org}. {SITE.dates}.
          </p>
        </div>

        <div className="sp-footer__col">
          <h4>Festival</h4>
          {SITE.nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault()
                scrollToId(n.id)
              }}
            >
              {n.label}
            </a>
          ))}
          <a
            href="#register"
            onClick={(e) => {
              e.preventDefault()
              scrollToId('register')
            }}
          >
            Register Now
          </a>
        </div>

        <div className="sp-footer__col">
          <h4>Information</h4>
          <p>{SITE.venue}</p>
          <p>{SITE.dates}</p>
          <p style={{ color: '#6f7686', fontSize: '0.76rem', lineHeight: 1.6 }}>
            {SITE.prizeDisclaimer}
          </p>
        </div>
      </div>

      <div className="sp-footer__base">
        <span>© {new Date().getFullYear()} SPIDO EVENT · {SITE.org}</span>
        <span>Partner placements, prize pool and state-level qualification subject to official confirmation.</span>
      </div>
    </footer>
  )
}
