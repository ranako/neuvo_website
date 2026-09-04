'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ReviewCarousel } from '@/components/reviews/ReviewCarousel'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Homepage — Client Reviews. Figma `Home Page` (0:81), band y6141–~7100:
 *  - badge     `Frame 365` 0:136 / 0:138 — "03 Client Reviews"
 *  - heading   `0:135`                   — 78px, "Straight Up" in red
 *  - carousel  `Frame 364` 0:85          — card field + testimonial block
 *
 * Header structure and rhythm are the System section's, deliberately: badge,
 * then a 78px two-line heading with the second line in red. That repetition is
 * what carries "Our System → Client Reviews" without any cross-section
 * animation — the two remain fully independent components.
 *
 * Content and wording are Figma's, unchanged. "Straight Up" is bold italic
 * red, which is what Figma sets — the italic axis is loaded in app/layout.tsx
 * for this one line. Deliberately different from the design:
 *
 *  - Figma's heading line-height is 81.34%, which at 78px overlaps the
 *    descenders of "Proof that we Deliver," into the cap line below. Set to
 *    0.95, the tightest value that clears them.
 *
 * Sizes are vw-based clamps calibrated to hit the Figma values at its 1280
 * frame and then scale; the file has no tablet or mobile frames.
 */

/** 78px @ 1280 — Figma `0:135`, the same ramp as the System heading. */
const HEADING_SIZE = 'text-[clamp(2rem,6.1vw,4.875rem)]'
/** 20px @ 1280 — matched to the System and Works badges. */
const BADGE_SIZE = 'text-[clamp(0.8125rem,1.39vw,1.25rem)]'

export function ClientReviews() {
  const reducedMotion = useReducedMotion()
  const { ref, isVisible } = useIntersectionObserver<HTMLElement>({
    threshold: 0.2,
    freezeOnceVisible: true,
  })

  /*
   * Pin: the section holds still on its last screenful while Recent Events
   * rides up over it. The same mechanism Works uses under System, for the same
   * reason and with the same caveat.
   *
   * `sticky bottom-0` is the obvious way to write it and it does not work —
   * Chrome drops a bottom-sticky constraint when the element is taller than
   * the scrollport. `top`-sticky has no such limit, so the pin is expressed as
   * a negative top offset: `100svh - height` puts the bottom edge at the foot
   * of the viewport. That needs the height, hence the observer below.
   *
   * The section is exactly one viewport whenever its content fits, which makes
   * the offset 0 and the measurement look redundant — it is not. On a short
   * desktop window the carousel outgrows `100svh`, and a plain `top-0` would
   * then pin the section by its TOP and hold its bottom off-screen for the
   * whole pin. Until the first measurement lands the fallback offset is large
   * enough that the section cannot stick early and flash.
   *
   * Unconditionally `sticky`, not `lg:sticky`: below `lg` the wrapper in
   * app/page.tsx carries no track, so there is zero travel and sticky cannot
   * move the section at all. Gating it instead would mean `top` applying to a
   * `relative` box, where that fallback offset really would move it.
   */
  const sectionRef = useRef<HTMLElement | null>(null)

  const setSection = useCallback(
    (node: HTMLElement | null) => {
      sectionRef.current = node
      ref.current = node
    },
    [ref]
  )

  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const measure = () => {
      section.style.setProperty('--reviews-h', `${section.offsetHeight}px`)
    }
    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  /*
   * Latched here rather than relying on the hook.
   *
   * `useIntersectionObserver`'s `freezeOnceVisible` only stops it RE-OBSERVING
   * — it keeps writing `isVisible` from every callback, so scrolling the
   * section out of view set it back to false. That rewound the entrance and
   * stopped autoplay dead the moment the reader scrolled up. The flag is
   * one-way here: once seen, revealed.
   *
   * The hook is shared with other sections, so the latch lives in this
   * component rather than changing behaviour they may depend on.
   */
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    if (isVisible) setRevealed(true)
  }, [isVisible])

  const rise = (delay: number) =>
    reducedMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: revealed ? 1 : 0 },
          transition: { duration: 0.3 },
        }
      : {
          initial: { opacity: 0, y: 24 },
          animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
          transition: { duration: 0.7, ease: EASE_OUT, delay },
        }

  return (
    <section
      ref={setSection}
      id="client-reviews"
      aria-labelledby="reviews-heading"
      style={{ top: 'calc(100svh - var(--reviews-h, 999999px))' }}
      className={cn(
        // Pinned on its last screenful — see the note on the measuring effect
        // above. The stacking and the track live on the wrapper in
        // app/page.tsx, because `sticky` takes the place of `relative`.
        'review-section sticky w-full overflow-hidden bg-white',
        // One viewport, contents centred in it. `svh` rather than `vh` so a
        // mobile browser's collapsing toolbar cannot crop the controls.
        'flex min-h-[100svh] flex-col justify-center',
        'py-[clamp(2rem,4vw,3.5rem)]'
      )}
    >
      {/*
        The wash behind the composition. Figma builds it from two large ellipse
        vectors (`0:116`, `0:128`, `0:130`) tinted off the brand red; as a pair
        of radial gradients it costs no geometry and scales with the section.
      */}
      <div aria-hidden className="review-wash" />
      {/* Figma bleaches the right of the band (`0:116`) so the testimonial
          reads on white instead of on the card field. */}
      <div aria-hidden className="review-veil" />

      <div className="review-head relative z-10 px-[5.72vw]">
        {/* Badge (0:136 / 0:138) */}
        <motion.p
          {...rise(0)}
          className={cn(
            'font-grotesk inline-flex w-fit items-center rounded-[37px]',
            'border border-[#ff2121] bg-[rgba(255,7,7,0.04)] px-[12px] py-[8px]',
            // Medium, not Figma's regular: #ff0101 at 20px regular is ~4.0:1 on
            // white and under AA. The same correction the System badge makes.
            'font-medium text-[#ff0101]',
            BADGE_SIZE
          )}
        >
          03 Client Reviews
        </motion.p>

        {/* Heading (0:135). The line break after the comma is Figma's. */}
        <motion.h2
          {...rise(0.08)}
          id="reviews-heading"
          className={cn(
            'font-grotesk mt-[clamp(1.25rem,2.2vw,2rem)] font-bold text-[#1a1a1a]',
            HEADING_SIZE,
            'leading-[0.95]'
          )}
        >
          Proof that we Deliver,
          <br />
          <span className="italic text-[var(--neuvo-red)]">Straight Up</span>
        </motion.h2>
      </div>

      {/*
        The carousel. Held to a narrower inset than the header so the card
        composition reads as the section's main visual element, the same
        relationship the System field has to its own heading.
      */}
      <div className="review-stage relative z-10 px-[3vw]">
        <ReviewCarousel revealed={revealed} />
      </div>
    </section>
  )
}

export default ClientReviews
