// ============================================================
// Chapter 01 — THE ARRIVAL (spec 07).
// Edge-to-edge cinematic city (3D) + a masked character plate, with the
// SPIDO wordmark deliberately occluded: the leading letters sit in front
// of the character while the rest fall behind it.
// ============================================================

import { SITE } from '@/data/site'
import { Wordmark } from '@/brand/Wordmark'
import { CinematicButton } from '@/ui/CinematicButton'
import { WebField } from '@/ui/WebField'
import { SplitText } from '@/ui/TextFX'
import { scrollToId } from '@/lib/useSmoothScroll'

export function Hero() {
  return (
    <section id="home" data-scene="city" data-chapter="arrival" className="sp-section sp-hero sp-vignette">
      {/* foreground webs (spec 08) — decorative, pointer-events none, clear of the copy */}
      <WebField className="sp-hero__web sp-hero__web--tl" corner="top-left" reach={520} spokes={8} rings={4} />
      <WebField className="sp-hero__web sp-hero__web--br" corner="top-left" reach={460} spokes={7} rings={3} />

      {/* layered lockup: back word → character → front word.
          The leading letters (SPI) sit IN FRONT of the figure, the rest behind. */}
      <div className="sp-hero__inner section-shell">
        <span className="sp-chapter">
          <b>01</b> THE ARRIVAL <span className="sp-chapter__rule" />
        </span>

        <div className="sp-hero__kicker">
          <span>{SITE.org}</span>
          <span>{SITE.kind}</span>
        </div>

        <div className="sp-hero__lockup">
          <Wordmark className="sp-hero__word sp-hero__word--back" scale={1.5} as="h1" />
          <img className="sp-hero__figure" src="/assets/img/hero-character.jpg" alt="" loading="eager" />
          <Wordmark className="sp-hero__word sp-hero__word--front" scale={1.5} as="div" />
        </div>

        <SplitText as="p" className="sp-hero__tagline" text={SITE.heroSub} stagger={0.03} />
        <p className="sp-hero__line">{SITE.heroLine}</p>

        <div className="sp-hero__meta">
          <span>
            <b>{SITE.venue}</b>
          </span>
          <span className="sp-hero__dot" />
          <span>{SITE.kind}</span>
          <span className="sp-hero__dot" />
          <span>{SITE.dates}</span>
        </div>

        <div className="sp-hero__cta">
          <CinematicButton web variant="primary" size="lg" onClick={() => scrollToId('register')}>
            Register Now
          </CinematicButton>
          <CinematicButton variant="secondary" size="lg" onClick={() => scrollToId('events')}>
            Explore Events
          </CinematicButton>
        </div>
      </div>

      <div className="sp-hero__scroll" aria-hidden="true">
        <i />
        <span>Scroll</span>
      </div>
    </section>
  )
}
