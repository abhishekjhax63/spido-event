// ============================================================
// Interactive spider-web field (spec 08).
// A reusable foreground web of tension cables. Points displace toward
// the pointer with a distance falloff so strands behave like elastic
// lines rather than static straight segments. Touch supported.
// Decorative only — pointer-events none, kept clear of text/controls.
// ============================================================

import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { getQuality } from '@/lib/quality'

type Props = {
  /** anchor corner of the web */
  corner?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center'
  spokes?: number
  rings?: number
  /** web reach in px */
  reach?: number
  className?: string
  style?: CSSProperties
  /** pointer reaction radius */
  react?: number
  accent?: string
}

const CORNERS: Record<NonNullable<Props['corner']>, [number, number]> = {
  'top-left': [0, 0],
  'top-right': [1, 0],
  'bottom-left': [0, 1],
  'bottom-right': [1, 1],
  center: [0.5, 0.5],
}

type Pt = { x: number; y: number; r: number; a: number }

export function WebField({
  corner = 'top-left',
  spokes = 7,
  rings = 4,
  reach = 460,
  className,
  style,
  react = 150,
  accent = 'rgba(210,226,255,0.22)',
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const linesRef = useRef<(SVGPolylineElement | null)[]>([])
  const reduced = useMemo(() => getQuality().reducedMotion, [])

  const layout = useMemo(() => {
    const [cx, cy] = CORNERS[corner]
    const pts: Pt[][] = []
    for (let i = 0; i < spokes; i++) {
      const a = (i / (spokes - 1)) * (Math.PI / 2) - 0.06
      const row: Pt[] = []
      for (let j = 0; j <= rings; j++) {
        const r = (reach * (j + 1)) / (rings + 1)
        row.push({ x: cx, y: cy, r, a })
      }
      pts.push(row)
    }
    return {
      anchor: [cx, cy] as [number, number],
      pts,
      arcs: Array.from({ length: rings }, (_, j) => j),
    }
  }, [corner, spokes, rings, reach])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg || reduced) return

    let px = -9999
    let py = -9999
    let raf = 0

    const onMove = (e: PointerEvent) => {
      const rect = svg.getBoundingClientRect()
      px = e.clientX - rect.left
      py = e.clientY - rect.top
    }

    const displace = (bx: number, by: number) => {
      const dx = px - bx
      const dy = py - by
      const d = Math.hypot(dx, dy)
      if (d > react) return [bx, by]
      const f = (1 - d / react) * 16
      const nd = d || 1
      return [bx + (dx / nd) * f, by + (dy / nd) * f]
    }

    const draw = () => {
      const { anchor, pts, arcs } = layout
      const w = svg.clientWidth
      const h = svg.clientHeight
      const ax = anchor[0] * w
      const ay = anchor[1] * h
      let idx = 0

      const point = (r: number, a: number) => {
        const bx = ax + Math.cos(a) * r
        const by = ay + Math.sin(a) * r
        return displace(bx, by)
      }

      // spokes
      for (let i = 0; i < pts.length; i++) {
        const row = pts[i]
        const coords: string[] = []
        for (let j = 0; j < row.length; j++) {
          const [x, y] = point(row[j].r, row[j].a)
          coords.push(`${x.toFixed(1)},${y.toFixed(1)}`)
        }
        linesRef.current[idx]?.setAttribute('points', coords.join(' '))
        idx++
      }
      // rings (arcs as polylines through spokes)
      for (const j of arcs) {
        const coords: string[] = []
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i][j + 1]
          const [x, y] = point(p.r, p.a)
          coords.push(`${x.toFixed(1)},${y.toFixed(1)}`)
        }
        linesRef.current[idx]?.setAttribute('points', coords.join(' '))
        idx++
      }
      raf = requestAnimationFrame(draw)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(draw)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [layout, react, reduced])

  const total = spokes + rings

  return (
    <svg
      ref={svgRef}
      className={className}
      style={style}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g stroke={accent} strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke">
        {Array.from({ length: total }, (_, i) => (
          <polyline
            key={i}
            ref={(el) => {
              linesRef.current[i] = el
            }}
            points=""
          />
        ))}
      </g>
    </svg>
  )
}
