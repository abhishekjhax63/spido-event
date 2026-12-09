// ============================================================
// Original SPIDO spider emblem — parametric, animated vector mark.
// Used by the loader, navigation, ending and social surfaces.
// ============================================================

import { clsx } from 'clsx'
import { useId } from 'react'

type Props = {
  className?: string
  size?: number | string
  /** animate crimson energy through the web pattern */
  animate?: boolean
  /** show the rotating web rings */
  rings?: boolean
  title?: string
}

export function SpiderEmblem({
  className,
  size = 96,
  animate = false,
  rings = true,
  title = 'SPIDO',
}: Props) {
  const uid = useId().replace(/:/g, '')
  const g = (n: string) => `sp-${uid}-${n}`

  return (
    <svg
      className={clsx('sp-emblem', animate && 'sp-emblem--live', className)}
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={g('tk')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor="#c7ced9" />
          <stop offset="0.52" stopColor="#6f7686" />
          <stop offset="0.6" stopColor="#f4f6fa" />
          <stop offset="1" stopColor="#565d6c" />
        </linearGradient>
        <linearGradient id={g('cr')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff3b5c" />
          <stop offset="0.5" stopColor="#e50932" />
          <stop offset="1" stopColor="#850c25" />
        </linearGradient>
        <radialGradient id={g('glow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#e50932" stopOpacity="0.5" />
          <stop offset="0.7" stopColor="#e50932" stopOpacity="0.07" />
          <stop offset="1" stopColor="#e50932" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="256" cy="256" r="240" fill={`url(#${g('glow')})`} />

      {rings && (
        <g fill="none" stroke="#a7b1c2" strokeOpacity="0.22" strokeWidth="1.4">
          <circle cx="256" cy="256" r="150" />
          <circle cx="256" cy="256" r="196" />
          <circle cx="256" cy="256" r="238" />
          <g strokeOpacity="0.16">
            <path d="M256 18 V494" />
            <path d="M18 256 H494" />
            <path d="M88 88 L424 424" />
            <path d="M424 88 L88 424" />
          </g>
        </g>
      )}

      <path
        d="M256 34 L448 145 L448 367 L256 478 L64 367 L64 145 Z"
        fill="none"
        stroke={`url(#${g('tk')})`}
        strokeWidth="6"
        opacity="0.6"
      />

      <g
        className="sp-emblem__legs"
        stroke={`url(#${g('cr')})`}
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M218 238 L120 150" />
        <path d="M210 272 L84 250" />
        <path d="M210 300 L96 358" />
        <path d="M226 326 L146 424" />
        <path d="M294 238 L392 150" />
        <path d="M302 272 L428 250" />
        <path d="M302 300 L416 358" />
        <path d="M286 326 L366 424" />
      </g>

      <path
        d="M256 172 L302 262 L256 378 L210 262 Z"
        fill={`url(#${g('tk')})`}
        stroke={`url(#${g('cr')})`}
        strokeWidth="4"
      />
      <path d="M256 206 L282 262 L256 330 L230 262 Z" fill="#08090e" opacity="0.75" />
      <g className="sp-emblem__eyes" fill="#185adb">
        <path d="M231 236 l24 -12 l0 28 z" />
        <path d="M281 236 l-24 -12 l0 28 z" />
      </g>
    </svg>
  )
}
