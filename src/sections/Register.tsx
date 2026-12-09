// ============================================================
// Cinematic registration (spec 22).
// Preserves usability: real labels, inline validation, a multi-step
// progress indicator and short panel transitions. No payment gateway or
// database is configured in this project, so submission is explicitly
// presented as a validated pre-registration — we never pretend otherwise.
// ============================================================

import { useState } from 'react'
import { GAMES } from '@/data/site'
import { CinematicButton } from '@/ui/CinematicButton'
import { playClick, playEnergy } from '@/lib/audio'

type Track = 'gaming' | 'hackathon' | 'masterclass'

const TRACKS: { id: Track; label: string; sub: string }[] = [
  { id: 'gaming', label: 'Gaming', sub: 'Free Fire · BGMI' },
  { id: 'hackathon', label: 'Hackathon', sub: 'E-Commerce · 3 rounds' },
  { id: 'masterclass', label: 'AI Masterclass', sub: 'Neural core session' },
]

const STEPS = ['Track', 'Details', 'Confirm']

export function Register() {
  const [step, setStep] = useState(0)
  const [track, setTrack] = useState<Track>('gaming')
  const [game, setGame] = useState<'freefire' | 'bgmi'>('freefire')
  const [form, setForm] = useState({ name: '', email: '', phone: '', org: '', team: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  const needsTeam = track === 'gaming' || track === 'hackathon'
  const gameData = GAMES.find((g) => g.id === game)!

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Enter your full name.'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = 'Enter a valid email address.'
    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone)) e.phone = 'Enter a valid contact number.'
    if (!form.org.trim()) e.org = 'Enter your institution.'
    if (needsTeam && !form.team.trim()) e.team = 'Enter your team name.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    playClick()
    if (step === 1 && !validate()) return
    setStep((s) => Math.min(2, s + 1))
  }

  const submit = () => {
    // No backend is wired in this build — do not claim a stored registration.
    playEnergy()
    setDone(true)
  }

  return (
    <section id="register" data-scene="final" data-chapter="final" className="sp-section sp-reg sp-vignette">
      <div className="section-shell">
        <span className="sp-label">Registration</span>
        <h2 className="sp-head__title sp-display" style={{ marginTop: 12 }}>
          CLAIM YOUR PLACE
        </h2>

        <div className="sp-reg__layout">
          <div>
            <p className="sp-head__lead">
              Lock in your slot across the gaming arena, the e-commerce hackathon or the AI
              masterclass. Enter your details below — registration opens with the festival.
            </p>
            <div className="sp-reg__note" style={{ marginTop: 24 }}>
              {track === 'gaming' && (
                <>
                  <strong style={{ color: '#f4f6fa' }}>
                    {gameData.name} — {gameData.fee} per team · {gameData.teamSize}.
                  </strong>
                  <br />
                </>
              )}
              {track === 'hackathon' && (
                <>
                  Registration fee and team size for the hackathon are announcing soon.
                  <br />
                </>
              )}
              Online submission and payments will open once registrations go live. This form
              validates your details locally in the meantime — nothing is transmitted yet.
            </div>
          </div>

          <div className="sp-reg__panel">
            <div className="sp-reg__steps" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1}>
              {STEPS.map((s, i) => (
                <span
                  key={s}
                  className="sp-reg__step"
                  data-done={i < step}
                  data-current={i === step}
                />
              ))}
            </div>

            {done ? (
              <div className="sp-reg__ok">
                <b>Details validated</b>
                <span>
                  Thanks, {form.name || 'champion'}. Your {TRACKS.find((t) => t.id === track)?.label}{' '}
                  entry is ready — online submission opens when registrations go live.
                </span>
              </div>
            ) : (
              <>
                {step === 0 && (
                  <div>
                    <div className="sp-field">
                      <label>Choose your track</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {TRACKS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            className="sp-chip"
                            data-active={track === t.id}
                            onClick={() => {
                              playClick()
                              setTrack(t.id)
                            }}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                      <span className="sp-field__error" aria-live="polite">
                        {TRACKS.find((t) => t.id === track)?.sub}
                      </span>
                    </div>

                    {track === 'gaming' && (
                      <div className="sp-field">
                        <label>Select your game</label>
                        <select value={game} onChange={(e) => setGame(e.target.value as 'freefire' | 'bgmi')}>
                          {GAMES.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name} — {g.fee} per team
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <div className="sp-field">
                      <label htmlFor="reg-name">Full name</label>
                      <input id="reg-name" value={form.name} onChange={set('name')} placeholder="Your name" />
                      {errors.name && <span className="sp-field__error">{errors.name}</span>}
                    </div>
                    <div className="sp-field--row">
                      <div className="sp-field">
                        <label htmlFor="reg-email">Email</label>
                        <input id="reg-email" type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" />
                        {errors.email && <span className="sp-field__error">{errors.email}</span>}
                      </div>
                      <div className="sp-field">
                        <label htmlFor="reg-phone">Phone</label>
                        <input id="reg-phone" inputMode="tel" value={form.phone} onChange={set('phone')} placeholder="+91…" />
                        {errors.phone && <span className="sp-field__error">{errors.phone}</span>}
                      </div>
                    </div>
                    <div className="sp-field">
                      <label htmlFor="reg-org">Institution / Organisation</label>
                      <input id="reg-org" value={form.org} onChange={set('org')} placeholder="Amity University Patna" />
                      {errors.org && <span className="sp-field__error">{errors.org}</span>}
                    </div>
                    {needsTeam && (
                      <div className="sp-field">
                        <label htmlFor="reg-team">Team name</label>
                        <input id="reg-team" value={form.team} onChange={set('team')} placeholder="Your squad" />
                        {errors.team && <span className="sp-field__error">{errors.team}</span>}
                      </div>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div className="sp-reg__note" style={{ marginTop: 0 }}>
                    <div style={{ marginBottom: 10, color: '#f4f6fa', fontFamily: "'Chakra Petch', sans-serif", fontSize: '1.1rem' }}>
                      Review your entry
                    </div>
                    <div>Track: {TRACKS.find((t) => t.id === track)?.label}</div>
                    {track === 'gaming' && <div>Game: {gameData.name} · {gameData.fee} per team</div>}
                    <div>Name: {form.name}</div>
                    <div>Email: {form.email}</div>
                    <div>Phone: {form.phone}</div>
                    <div>Institution: {form.org}</div>
                    {needsTeam && <div>Team: {form.team}</div>}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
                  {step > 0 && (
                    <CinematicButton variant="ghost" magnetic={false} onClick={() => setStep((s) => s - 1)}>
                      Back
                    </CinematicButton>
                  )}
                  {step < 2 ? (
                    <CinematicButton web={step === 1} variant="primary" onClick={next}>
                      Continue
                    </CinematicButton>
                  ) : (
                    <CinematicButton web variant="primary" onClick={submit}>
                      Submit Entry
                    </CinematicButton>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
