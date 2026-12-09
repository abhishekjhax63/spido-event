// ============================================================
// Optional cinematic sound toggle (spec 25).
// Off by default; nothing autoplays. Sounds are synthesised in
// @/lib/audio (Web Audio API) — no copyrighted audio.
// ============================================================

import { setState, useCinematic } from '@/lib/store'
import { playClick, setSoundEnabled } from '@/lib/audio'

export function SoundToggle() {
  const sound = useCinematic((s) => s.sound)

  const toggle = () => {
    const next = !sound
    setState({ sound: next })
    setSoundEnabled(next)
    if (next) playClick()
  }

  return (
    <button
      type="button"
      className="sp-sound"
      data-on={sound}
      onClick={toggle}
      aria-pressed={sound}
      aria-label={sound ? 'Disable cinematic sound' : 'Enable cinematic sound'}
      title={sound ? 'Sound on' : 'Sound off'}
    >
      {sound ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 6h2.5L8 3.5v9L4.5 10H2z" fill="currentColor" />
          <path
            d="M10.5 5.5a4 4 0 0 1 0 5M12.5 3.5a6.5 6.5 0 0 1 0 9"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 6h2.5L8 3.5v9L4.5 10H2z" fill="currentColor" />
          <path
            d="M11 6l4 4M15 6l-4 4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  )
}
