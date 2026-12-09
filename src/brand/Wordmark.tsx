// ============================================================
// SPIDO EVENT custom wordmark.
// SPIDO — enormous, bold, metallic, crimson-edged (dominant).
// EVENT — minimal, widely letter-spaced, ~17% of SPIDO's height.
// ============================================================

import { clsx } from 'clsx'
import type { CSSProperties } from 'react'

type Props = {
  className?: string
  /** multiplier over the responsive base size */
  scale?: number
  align?: 'center' | 'left' | 'right'
  /** crimson edge illumination */
  glow?: boolean
  /** letters spaced for the compact navigation lockup */
  compact?: boolean
  as?: 'h1' | 'h2' | 'div' | 'span'
}

export function Wordmark({
  className,
  scale = 1,
  align = 'center',
  glow = true,
  compact = false,
  as: Tag = 'div',
}: Props) {
  return (
    <Tag
      className={clsx('spido-lockup', glow && 'spido-lockup--glow', className)}
      style={
        {
          '--wm-scale': scale,
          '--wm-align': align,
        } as CSSProperties
      }
      data-compact={compact ? 'true' : undefined}
      aria-label="SPIDO EVENT"
    >
      <span className="spido-lockup__core spido-wordmark" aria-hidden="true">
        SPIDO
      </span>
      <span className="spido-lockup__sub" aria-hidden="true">
        {'EVENT'.split('').map((c, i) => (
          <span key={i} className="spido-lockup__sub-char">
            {c}
          </span>
        ))}
      </span>
    </Tag>
  )
}
