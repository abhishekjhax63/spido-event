// ============================================================
// Chapter 02 — THE BATTLE / Gaming Arena (spec 11 + 12).
// DAY 01 esports arena. A console-style selector swaps the environment,
// the title assembles and the CTA stays prominent — no identical cards.
// ============================================================

import { GAMES, PARTNERS } from '@/data/site'
import { setState, useCinematic } from '@/lib/store'
import { CinematicButton } from '@/ui/CinematicButton'
import { AmbientVideo } from '@/ui/AmbientVideo'
import { MaskedText, SweepHeadline } from '@/ui/TextFX'
import { scrollToId } from '@/lib/useSmoothScroll'
import { playClick } from '@/lib/audio'

const FRAGNADO = PARTNERS.find((p) => p.id === 'fragnado')!

export function GamingArena() {
  const activeGame = useCinematic((s) => s.activeGame)
  const active = GAMES.find((g) => g.id === activeGame) ?? GAMES[0]

  return (
    <section id="events" data-scene="arena" data-chapter="battle" className="sp-section sp-arena sp-vignette">
      <div className="section-shell">
        <span className="sp-chapter">
          <b>02</b> THE BATTLE <span className="sp-chapter__rule" />
        </span>

        <div className="sp-arena__marquee">
          <span className="sp-arena__day">DAY 01</span>
          <div>
            <SweepHeadline>
              <h2 className="sp-arena__title">GAMING CHAMPIONSHIP</h2>
            </SweepHeadline>
            <MaskedText
              as="p"
              className="sp-head__lead"
              lines={['THE BATTLE BEGINS. Two competitive titles, one arena, zero second chances.']}
            />
          </div>
        </div>

        <div className="sp-arena__layout">
          {/* console-style game selector */}
          <div className="sp-console">
            <div className="sp-console__rail" role="tablist" aria-label="Choose a game">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  role="tab"
                  aria-selected={activeGame === g.id}
                  className="sp-console__tab"
                  data-active={activeGame === g.id}
                  onClick={() => {
                    playClick()
                    setState({ activeGame: g.id })
                  }}
                >
                  <b>{g.short}</b>
                  <span>{g.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <div className="sp-console__stage" role="tabpanel" aria-live="polite">
              <div className="sp-console__media">
                <img src={active.poster} alt={`${active.name} arena`} loading="lazy" />
                <AmbientVideo src={active.video} poster={active.poster} />
              </div>

              <div className="sp-console__body">
                <span className="sp-console__tag">{active.tagline}</span>
                <h3 className="sp-console__name">{active.name}</h3>
                <div className="sp-console__perks">
                  {active.perks.map((p) => (
                    <span key={p} className="sp-perk">
                      {p}
                    </span>
                  ))}
                </div>
                <div className="sp-console__foot">
                  <div className="sp-console__price">
                    <b>{active.fee}</b>
                    <span>per team · {active.teamSize}</span>
                  </div>
                  <CinematicButton web variant="primary" onClick={() => scrollToId('register')}>
                    {active.cta}
                  </CinematicButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* featured partner — subject to approval */}
        <div className="sp-featured">
          <span className="sp-featured__label">eSports Partner</span>
          <span className="sp-featured__name" style={{ color: FRAGNADO.brand }}>
            {FRAGNADO.name}
          </span>
          <span className="sp-featured__note">{FRAGNADO.note} · subject to approval</span>
        </div>
      </div>
    </section>
  )
}
