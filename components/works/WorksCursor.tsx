'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/**
 * The Works cursor — Figma `Frame 243` (0:408), annotated in the file as
 * "cursor for this div only" (0:843).
 *
 * Scoped: it only exists while the pointer is inside the element passed in,
 * and the native cursor is restored the moment it leaves. Position is written
 * straight to the element via GSAP quickTo, so no React state changes while
 * the pointer moves.
 *
 * Two states — a small dot across the Works area, expanding into the Figma
 * "view project" pill over a card.
 */
export function WorksCursor({
  containerRef,
  enabled,
  reducedMotion = false,
}: {
  containerRef: React.RefObject<HTMLElement>
  /** False on touch devices. */
  enabled: boolean
  /** Drops the follow easing; the cursor itself stays, it is an affordance. */
  reducedMotion?: boolean
}) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const cursor = cursorRef.current
    const label = labelRef.current
    const dot = dotRef.current
    if (!enabled || !container || !cursor || !label || !dot) return

    gsap.set(cursor, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.6 })

    const follow = reducedMotion
      ? { duration: 0, ease: 'none' as const }
      : { duration: 0.35, ease: 'power3' as const }
    const moveX = gsap.quickTo(cursor, 'x', follow)
    const moveY = gsap.quickTo(cursor, 'y', follow)

    let over = false

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      moveX(event.clientX)
      moveY(event.clientY)

      const onCard = !!(event.target as Element | null)?.closest?.('[data-works-card]')
      if (onCard === over) return
      over = onCard
      // The pill is the Figma cursor; the dot is the resting state between cards.
      gsap.to(cursor, {
        width: onCard ? 'auto' : 16,
        height: onCard ? 'auto' : 16,
        duration: 0.35,
        ease: 'power3',
      })
      gsap.to(label, { opacity: onCard ? 1 : 0, duration: 0.25, ease: 'power2' })
      gsap.to(dot, { opacity: onCard ? 0 : 1, duration: 0.2, ease: 'power2' })
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      // Jump to the pointer before fading in, so it never flies in from 0,0.
      gsap.set(cursor, { x: event.clientX, y: event.clientY })
      gsap.to(cursor, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3' })
    }

    const onLeave = () => {
      gsap.to(cursor, { opacity: 0, scale: 0.6, duration: 0.25, ease: 'power3' })
      over = false
    }

    container.addEventListener('pointerenter', onEnter)
    container.addEventListener('pointermove', onMove)
    container.addEventListener('pointerleave', onLeave)
    // The pointer can also leave via the window (tab switch, devtools).
    window.addEventListener('blur', onLeave)

    return () => {
      container.removeEventListener('pointerenter', onEnter)
      container.removeEventListener('pointermove', onMove)
      container.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [containerRef, enabled, reducedMotion])

  if (!enabled) return null

  return (
    <div
      ref={cursorRef}
      aria-hidden
      className={cn(
        'pointer-events-none fixed left-0 top-0 z-[60] flex items-center justify-center',
        // Figma 0:408 — rgba(148,115,73,0.07), radius 78, px37 py17. Given the
        // same glass treatment as the cards so it belongs to the surface.
        'rounded-[78px] bg-[rgba(148,115,73,0.07)] backdrop-blur-md backdrop-saturate-[120%]',
        'border border-white/[0.09] shadow-[0_18px_50px_-24px_rgba(0,0,0,0.9)]',
        'h-4 w-4 opacity-0'
      )}
    >
      <span ref={dotRef} className="absolute size-full rounded-full bg-[var(--neuvo-paper)]/80" />
      <span
        ref={labelRef}
        className={cn(
          'font-grotesk whitespace-nowrap px-[37px] py-[17px] font-medium text-white opacity-0',
          'text-[clamp(1rem,1.6vw,1.5rem)]'
        )}
      >
        <SiteText id="a868a08c3fb5" value={"view project"} source="components/works/WorksCursor.tsx"/></span>
    </div>
  )
}

export default WorksCursor
