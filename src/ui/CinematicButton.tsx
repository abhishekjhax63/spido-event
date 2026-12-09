// ============================================================
// Next-generation button system (spec 20).
// Physical futuristic hardware: layered titanium, beveled edges,
// energy travelling the border, magnetic hover, spring recovery,
// web-pattern hover (Register) and a click energy pulse.
// ============================================================

import { clsx } from 'clsx'
import { useRef, useState, type ReactNode } from 'react'
import { getQuality } from '@/lib/quality'
import { playClick } from '@/lib/audio'

type Variant = 'primary' | 'secondary' | 'ghost'

type Props = {
  children: ReactNode
  onClick?: () => void
  href?: string
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  magnetic?: boolean
  /** show the web pattern on hover (primary Register CTA) */
  web?: boolean
  className?: string
  ariaLabel?: string
  disabled?: boolean
}

export function CinematicButton({
  children,
  onClick,
  href,
  variant = 'primary',
  size = 'md',
  magnetic = true,
  web = false,
  className,
  ariaLabel,
  disabled,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  const [pulse, setPulse] = useState(false)
  const reduced = getQuality().reducedMotion

  const handleMove = (e: React.MouseEvent) => {
    if (!magnetic || reduced || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
    ref.current.style.transform = `translate3d(${dx * 6}px, ${dy * 5}px, 0)`
  }

  const handleLeave = () => {
    if (!ref.current) return
    ref.current.style.transform = 'translate3d(0,0,0)'
  }

  const handleClick = () => {
    playClick()
    if (!reduced) {
      setPulse(true)
      window.setTimeout(() => setPulse(false), 720)
    }
    onClick?.()
  }

  const inner = (
    <>
      <span className="sp-btn__edge" aria-hidden="true" />
      <span className="sp-btn__energy" aria-hidden="true" />
      {web && <span className="sp-btn__web" aria-hidden="true" />}
      <span className="sp-btn__label">{children}</span>
      <span className="sp-btn__sheen" aria-hidden="true" />
    </>
  )

  const className_ = clsx(
    'sp-btn',
    `sp-btn--${variant}`,
    `sp-btn--${size}`,
    pulse && 'is-pulsing',
    className,
  )

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        className={className_}
        aria-label={ariaLabel}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={(e) => {
          e.preventDefault()
          handleClick()
        }}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      className={className_}
      aria-label={ariaLabel}
      disabled={disabled}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
    >
      {inner}
    </button>
  )
}
