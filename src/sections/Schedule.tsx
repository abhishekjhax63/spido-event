// ============================================================
// Schedule (spec: nav "Schedule").
// Honest timeline: exactly the confirmed programme items, with timings
// left as "Announcing Soon" rather than invented slots.
// ============================================================

const DAYS = [
  {
    id: 'day-01',
    label: 'Day 01',
    title: 'GAMING CHAMPIONSHIP',
    accent: 'crimson' as const,
    rows: ['Free Fire — squad battles', 'BGMI — squad battles', 'Register Your Squad on arrival'],
  },
  {
    id: 'day-02',
    label: 'Day 02',
    title: 'INNOVATION TRACK',
    accent: 'electric' as const,
    rows: ['E-Commerce Hackathon — three rounds', 'AI Masterclass', 'Championship Reveal'],
  },
]

export function Schedule() {
  return (
    <section id="schedule" className="sp-section sp-sched">
      <div className="section-shell">
        <span className="sp-label" data-accent="electric">
          Programme
        </span>
        <h2 className="sp-head__title sp-display" style={{ marginTop: 12 }}>
          TWO DAYS. ONE ARENA.
        </h2>
        <p className="sp-head__lead" style={{ marginTop: 14 }}>
          Dates and timings are announcing soon. The programme below is the confirmed structure of
          the festival.
        </p>

        <div className="sp-sched__grid">
          {DAYS.map((d) => (
            <article key={d.id} className="sp-sched__day" data-accent={d.accent}>
              <span className="sp-sched__dayno">{d.label}</span>
              <h3 className="sp-sched__daytitle">{d.title}</h3>
              <div className="sp-sched__list">
                {d.rows.map((r) => (
                  <div key={r} className="sp-sched__row">
                    <span className="sp-sched__time">TBA</span>
                    <span className="sp-sched__what">{r}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
