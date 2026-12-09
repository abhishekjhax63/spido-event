// ============================================================
// Ambient looping video (spec 27).
// Only mounted when the quality profile allows compressed video, and it
// only plays while on screen — heavy scenes never run offscreen.
// ============================================================

import { useEffect, useRef } from 'react'
import { getQuality } from '@/lib/quality'

export function AmbientVideo({
  src,
  poster,
  className,
}: {
  src: string
  poster?: string
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const q = getQuality()
  const allowed = q.enableVideo && !q.reducedMotion

  useEffect(() => {
    if (!allowed) return
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.12 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [allowed])

  if (!allowed) return null

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    />
  )
}
