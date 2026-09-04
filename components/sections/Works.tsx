'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ProjectCard } from '@/components/works/ProjectCard'
import { WorksBackground } from '@/components/works/WorksBackground'
import { WorksCursor } from '@/components/works/WorksCursor'
import { PROJECTS } from '@/lib/works'
import { cn } from '@/lib/utils'

/**
 * Homepage — Works. Figma `Frame 221` (0:350), y1534 on the Home Page:
 *  - badge    `Frame 237` 0:351 — "01 Selected work", 01 in red
 *  - heading  `Frame 199` 0:353 — 78px, "obsessions" in #ff0101
 *  - grid     `Frame 220` 0:355 — five bento cards over three rows
 *
 * The section carries the Figma gradient and is pulled up over the Showreel
 * with a negative margin, so it takes the viewport over through the page's
 * own scroll rather than through a pin.
 */


export function Works() {
  const sectionRef = useRef<HTMLElement>(null)
  // Two separate questions, deliberately not conflated: whether there is a
  // mouse at all, and whether the visitor wants motion. Gating both on one
  // query meant reduced motion silently removed the cursor too.
  const [hasMouse, setHasMouse] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = window.matchMedia('(max-width: 1023px)')
    const update = () => {
      setHasMouse(pointer.matches)
      setReducedMotion(motion.matches)
      setCompact(narrow.matches)
    }
    update()
    pointer.addEventListener('change', update)
    motion.addEventListener('change', update)
    narrow.addEventListener('change', update)
    return () => {
      pointer.removeEventListener('change', update)
      motion.removeEventListener('change', update)
      narrow.removeEventListener('change', update)
    }
  }, [])

  /*
   * Pin: the section holds still on its last screenful while System rides up
   * over it.
   *
   * `sticky bottom-0` is the obvious way to write that and it does not work —
   * Chrome drops a bottom-sticky constraint when the element is taller than the
   * scrollport, because the box can never sit inside the sticky rectangle.
   * Measured: the section was never offset by a single pixel.
   *
   * `top`-sticky has no such limitation, so the same pin is expressed as a
   * negative top offset — `100svh - height` puts the bottom edge at the foot of
   * the viewport. That needs the height, hence the observer. Until it has
   * measured, the fallback offset is large enough that the section cannot stick
   * early and flash.
   */
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const measure = () => {
      section.style.setProperty('--works-h', `${section.offsetHeight}px`)
    }
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  // Cards rise into place as the grid comes up, staggered. Batched so a row
  // reveals together rather than each card firing on its own trigger.
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-works-card]', section)
      gsap.set(cards, { opacity: 0, y: 30 })
      ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            overwrite: true,
          }),
      })
    })
    return () => mm.revert()
  }, [])

  // The cursor is an affordance, so it survives reduced motion (without the
  // easing). Pointer tilt is pure decoration, so it does not.
  const cursorEnabled = hasMouse
  const tiltEnabled = hasMouse && !reducedMotion
  // Tablet-width pointers get the same interaction at reduced intensity.
  const strength = compact ? 0.6 : 1

  const [first, second, wide, fourth, fifth] = PROJECTS

  return (
    <section
      ref={sectionRef}
      aria-labelledby="works-heading"
      style={{ top: 'calc(100svh - var(--works-h, 999999px))' }}
      className={cn(
        // Pinned on its last screenful — see the note on the measuring effect
        // above. The pull-up over Showreel and the stacking live on the wrapper
        // in app/page.tsx: `sticky` replaces `relative`, and a negative margin
        // on a sticky element fights its own offset.
        'sticky w-full bg-[#070707]',
        'px-[5.72vw] py-[clamp(2rem,3.29vw,2.625rem)]',
        // Hides the native cursor across the whole section and everything in
        // it, in CSS rather than from a pointer handler, so it cannot depend
        // on event timing.
        cursorEnabled && 'cursor-hidden'
      )}
    >
      <WorksBackground />

      <WorksCursor
        containerRef={sectionRef}
        enabled={cursorEnabled}
        reducedMotion={reducedMotion}
      />

      <div className="relative z-10 flex flex-col gap-[clamp(1.75rem,3.5vw,2.8125rem)]">
        {/* Badge (0:351) */}
        <p
          className={cn(
            'font-grotesk inline-flex w-fit items-center rounded-[64px] border border-white/10',
            'px-[10px] py-[10px] text-[clamp(0.8125rem,1.57vw,1.25rem)] text-[#d6d6d6]'
          )}
        >
          <span className="text-neuvo-red">01</span>
          <span className="ml-[0.4em]">Selected work</span>
        </p>

        {/* Heading (0:354) — 78px @1277 */}
        <h2
          id="works-heading"
          className={cn(
            // No literal max-width from Figma: Archivo is wider than Forma
            // DJR Banner and would wrap "obsessions" onto its own line.
            'font-grotesk font-bold leading-[1.2] text-white',
            'text-[clamp(2rem,6.11vw,4.875rem)]'
          )}
        >
          A field guide of recent <span className="text-[#ff0101]">obsessions</span>
        </h2>

        {/* Bento grid (0:355) */}
        <div className="flex flex-col gap-[clamp(2rem,3.68vw,2.9375rem)]">
          <div className="flex flex-col gap-[clamp(2.5rem,6.03vw,4.8125rem)]">
            {/* Row 1 (0:358) — two cards, top-aligned so the heights differ */}
            <div className="grid items-start gap-[clamp(1.25rem,2.58vw,2.0625rem)] md:grid-cols-2">
              <ProjectCard project={first} interactive={tiltEnabled} strength={strength} />
              <ProjectCard project={second} interactive={tiltEnabled} strength={strength} />
            </div>

            {/* Full-width card (0:367) */}
            <ProjectCard project={wide} interactive={tiltEnabled} strength={strength} />
          </div>

          {/* Row 3 (0:371) — two cards, top-aligned */}
          <div className="grid items-start gap-[clamp(1.25rem,2.58vw,2.0625rem)] md:grid-cols-2">
            <ProjectCard project={fourth} interactive={tiltEnabled} strength={strength} />
            <ProjectCard project={fifth} interactive={tiltEnabled} strength={strength} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Works
