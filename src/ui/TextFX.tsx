// ============================================================
// Premium typography reveal effects (spec 23). No ordinary fade-ins:
// character stagger, masked line reveals, engraved illumination and
// heading light-sweeps — all driven by GSAP/ScrollTrigger and skipped
// for reduced-motion users.
// ============================================================

import { useEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { getQuality } from '@/lib/quality'

const START = 'top 85%'

/** Character-based metallic assembly. */
export function SplitText({
  text,
  as: Tag = 'span',
  className,
  stagger = 0.024,
  delay = 0,
}: {
  text: string
  as?: ElementType
  className?: string
  stagger?: number
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (getQuality().reducedMotion) return
    const chars = el.querySelectorAll('.sp-reveal-char')
    const ctx = gsap.context(() => {
      gsap.from(chars, {
        yPercent: 118,
        opacity: 0,
        rotateX: -55,
        duration: 1,
        delay,
        stagger,
        ease: 'power4.out',
        scrollTrigger: { trigger: el, start: START },
      })
    }, el)
    return () => ctx.revert()
  }, [text, stagger, delay])

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} className="sp-reveal-char" aria-hidden="true">
          {c === ' ' ? '\u00A0' : c}
        </span>
      ))}
    </Tag>
  )
}

/** Masked line reveal — lines slide up from behind a clip edge. */
export function MaskedText({
  lines,
  as: Tag = 'div',
  className,
  lineClassName,
  delay = 0,
}: {
  lines: ReactNode[]
  as?: ElementType
  className?: string
  lineClassName?: string
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (getQuality().reducedMotion) return
    const inner = el.querySelectorAll('.sp-masked-line > span')
    const ctx = gsap.context(() => {
      gsap.from(inner, {
        yPercent: 120,
        duration: 1.05,
        delay,
        stagger: 0.09,
        ease: 'power4.out',
        scrollTrigger: { trigger: el, start: START },
      })
    }, el)
    return () => ctx.revert()
  }, [lines, delay])

  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className={`sp-masked-line ${lineClassName ?? ''}`}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  )
}

/** Engraved text that illuminates as it enters the viewport. */
export function EngravedHeadline({
  text,
  as: Tag = 'h3',
  className,
}: {
  text: string
  as?: ElementType
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chars = el.querySelectorAll('.sp-engraved')
    if (getQuality().reducedMotion) {
      chars.forEach((c) => c.classList.add('is-lit'))
      return
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: START,
        onEnter: () =>
          gsap.to(chars, {
            color: '#f4f6fa',
            duration: 0.5,
            stagger: 0.03,
            ease: 'power2.out',
            onStart: () => chars.forEach((c) => c.classList.add('is-lit')),
          }),
      })
    }, el)
    return () => ctx.revert()
  }, [text])

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} className="sp-engraved" aria-hidden="true">
          {c === ' ' ? '\u00A0' : c}
        </span>
      ))}
    </Tag>
  )
}

/** Adds a one-shot light sweep across a heading when it enters view. */
export function SweepHeadline({
  children,
  className,
  play = true,
}: {
  children: ReactNode
  className?: string
  play?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !play || getQuality().reducedMotion) return
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: START,
        onEnter: () => {
          el.classList.add('is-sweeping')
          gsap.delayedCall(1.3, () => el.classList.remove('is-sweeping'))
        },
      })
    }, el)
    return () => ctx.revert()
  }, [play])

  return (
    <div ref={ref} className={`sp-sweep ${className ?? ''}`}>
      {children}
    </div>
  )
}
