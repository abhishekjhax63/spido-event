// ============================================================
// Floating navigation (spec 21).
// Smoked glass + metallic edges, large SPIDO / small EVENT lockup,
// an illuminated web-strand active indicator and a web-shaped
// mobile reveal. Fully keyboard accessible.
// ============================================================

import { useEffect, useRef, useState } from 'react'
import { SITE } from '@/data/site'
import { setState, useCinematic } from '@/lib/store'
import { scrollToId } from '@/lib/useSmoothScroll'
import { SpiderEmblem } from '@/brand/SpiderEmblem'
import { CinematicButton } from '@/ui/CinematicButton'
import { SoundToggle } from '@/ui/SoundToggle'
import { CursorToggle } from '@/ui/Cursor'
import { playEnergy, playWhoosh } from '@/lib/audio'

const NAV_ITEMS = [...SITE.nav]

export function Nav() {
  const menuOpen = useCinematic((s) => s.menuOpen)
  const [active, setActive] = useState('home')
  const [live, setLive] = useState(false)
  const liveTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (liveTimer.current) window.clearTimeout(liveTimer.current)
  }, [])

  // lightweight scrollspy over the real sections
  useEffect(() => {
    const ids = NAV_ITEMS.map((n) => n.id)
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!sections.length) return

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: [0.05, 0.25, 0.5] },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  const go = (id: string) => {
    playWhoosh()
    setState({ menuOpen: false })
    scrollToId(id)
  }

  // easter egg (spec 28): activating the emblem fires a crimson energy surge
  const activate = () => {
    playEnergy()
    setLive(true)
    if (liveTimer.current) window.clearTimeout(liveTimer.current)
    liveTimer.current = window.setTimeout(() => setLive(false), 3600)
  }

  return (
    <>
      <header className="sp-nav">
        <div className="sp-nav__logo">
          {/* easter egg (spec 28): the emblem activates when clicked */}
          <button
            type="button"
            className="sp-nav__emblem"
            onClick={activate}
            aria-label="Activate SPIDO emblem"
          >
            <SpiderEmblem size={30} animate={live} />
          </button>
          <button
            type="button"
            className="sp-nav__logo-text"
            onClick={() => go('home')}
            aria-label="SPIDO EVENT — home"
          >
            <span className="sp-nav__logo-main text-metal">SPIDO</span>
            <span className="sp-nav__logo-sub">EVENT</span>
          </button>
        </div>

        <nav className="sp-nav__items" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className="sp-nav__item"
              data-active={active === item.id}
              onClick={() => go(item.id)}
            >
              {item.label}
              {active === item.id && <span className="sp-nav__indicator" />}
            </button>
          ))}
        </nav>

        <div className="sp-nav__right">
          <SoundToggle />
          <CursorToggle />
          <CinematicButton size="sm" onClick={() => go('register')} magnetic={false}>
            Register Now
          </CinematicButton>
          <button
            className="sp-nav__burger"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setState({ menuOpen: !menuOpen })}
          >
            <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
              <path
                d="M1 1h16M1 7h16M1 13h16"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* mobile menu — web-shaped reveal */}
      <div className={`sp-menu ${menuOpen ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-hidden={!menuOpen}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            className="sp-menu__item"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => go(item.id)}
          >
            {item.label}
          </button>
        ))}
        <button className="sp-menu__item" tabIndex={menuOpen ? 0 : -1} onClick={() => go('register')}>
          Register Now
        </button>
      </div>
    </>
  )
}
