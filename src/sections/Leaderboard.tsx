// ============================================================
// Chapter 05 — THE CHAMPIONS / Hall of Champions (spec 19).
// Three categories switch with a mechanical transition. No teams, scores or
// winners are invented — before results publish, the arena waits. Results
// stay data-driven so real standings can be dropped into LEADERBOARD_RESULTS.
// ============================================================

import { useState } from 'react'
import {
  LEADERBOARD_CATEGORIES,
  LEADERBOARD_RESULTS,
  type LeaderboardCategory,
} from '@/data/site'
import { EngravedHeadline } from '@/ui/TextFX'
import { playClick } from '@/lib/audio'

const MEDALS = ['gold', 'silver', 'bronze'] as const

export function Leaderboard() {
  const [cat, setCat] = useState<LeaderboardCategory>('freefire')
  const rows = LEADERBOARD_RESULTS[cat]
  const hasResults = rows.length > 0

  return (
    <section id="leaderboard" data-scene="podium" data-chapter="champions" className="sp-section sp-champs sp-vignette">
      <div className="section-shell">
        <span className="sp-chapter">
          <b>05</b> THE CHAMPIONS <span className="sp-chapter__rule" />
        </span>
        <div style={{ marginTop: 12 }}>
          <EngravedHeadline
            as="h2"
            className="sp-head__title sp-display"
            text="HALL OF CHAMPIONS"
          />
        </div>
        <p className="sp-head__lead" style={{ marginTop: 14 }}>
          Pick a discipline. The podium rotates into position.
        </p>

        <div className="sp-champs__switch" role="tablist" aria-label="Leaderboard category">
          {LEADERBOARD_CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              className="sp-chip"
              data-active={cat === c.id}
              onClick={() => {
                playClick()
                setCat(c.id)
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="sp-champs__board" key={cat}>
          {hasResults ? (
            <div className="sp-standings">
              {rows.map((r, i) => (
                <div
                  key={r.team}
                  className="sp-standings__row"
                  data-medal={MEDALS[i] ?? undefined}
                >
                  <span className="sp-standings__rank">{String(r.rank).padStart(2, '0')}</span>
                  <span className="sp-standings__team">{r.team}</span>
                  <span className="sp-standings__score">{r.score}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="sp-champs__await">
              <b>THE ARENA AWAITS ITS CHAMPIONS</b>
              <span>Results will be announced after the event.</span>
            </div>
          )}

          <div className="sp-podium-viz" aria-hidden="true">
            <div className="sp-podium-viz__tier" data-medal="silver" />
            <div className="sp-podium-viz__tier" data-medal="gold" />
            <div className="sp-podium-viz__tier" data-medal="bronze" />
          </div>
        </div>
      </div>
    </section>
  )
}
