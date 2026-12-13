'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ReviewContent } from '@/components/reviews/ReviewContent'
import { ReviewArrows, ReviewPagination } from '@/components/reviews/ReviewControls'
import { ReviewStack } from '@/components/reviews/ReviewStack'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE_OUT } from '@/lib/motion'
import { REVIEWS, REVIEW_INTERVAL } from '@/lib/reviews'

/**
 * The review carousel.
 *
 * `activeIndex` is the only state that describes which review is showing.
 * The photo, the quote, the name, the role, every card's position and the
 * pagination all derive from it, so there is nothing to keep in sync and no
 * second source of truth that can drift.
 *
 * AUTOPLAY is one timer and only one. The effect below depends on
 * `activeIndex`, so any change — autoplay or a click — tears the old timeout
 * down and starts a fresh one. That is what makes "reset the timer on manual
 * navigation" free rather than something to remember, and why timers cannot
 * accumulate however fast the arrows are clicked.
 *
 * REPEATED CLICKS are safe because nothing here is queued. The stack animates
 * toward a target derived from `activeIndex`; clicking again just moves the
 * target, and Motion retargets mid-flight. The text uses `mode="wait"`, which
 * plays the current exit and then the latest entry, skipping intermediates.
 */
export function ReviewCarousel({ revealed }: { revealed: boolean }) {
  const total = REVIEWS.length
  const reducedMotion = useReducedMotion()

  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const go = useCallback(
    (next: number) => setActiveIndex(((next % total) + total) % total),
    [total]
  )
  const next = useCallback(() => setActiveIndex((i) => (i + 1) % total), [total])
  const prev = useCallback(
    () => setActiveIndex((i) => (i - 1 + total) % total),
    [total]
  )

  /* --- autoplay ---------------------------------------------------------- */
  useEffect(() => {
    // Nothing runs before the entrance has played, so the first review is not
    // already sliding away while the section is still arriving.
    if (!revealed || paused) return
    const id = window.setTimeout(next, REVIEW_INTERVAL)
    return () => window.clearTimeout(id)
  }, [revealed, paused, activeIndex, next])

  /* --- pause while the pointer is inside --------------------------------- */
  /*
   * Fine pointers only. On touch there is no leave event to match an enter, so
   * a tap would pause autoplay for good; swipe is the touch affordance instead.
   */
  const [finePointer, setFinePointer] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    setFinePointer(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const hoverProps = finePointer
    ? {
        onPointerEnter: () => setPaused(true),
        onPointerLeave: () => setPaused(false),
      }
    : {}

  /* --- swipe -------------------------------------------------------------- */
  /*
   * Pointer events rather than a carousel dependency: the whole gesture is a
   * threshold on one axis, and the project has no slider library to reuse. It
   * also keeps the stack's own transforms free of a drag transform.
   *
   * Horizontal intent is required — a vertical drag is the page scrolling, and
   * swallowing it would break scrolling through the section on a phone.
   */
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null)

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return
    gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const start = gesture.current
    gesture.current = null
    if (!start || start.id !== e.pointerId) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.2) return
    if (dx < 0) next()
    else prev()
  }

  /* --- keyboard ----------------------------------------------------------- */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    }
  }

  /* --- preload ------------------------------------------------------------ */
  /*
   * The card for every review is mounted from the start, so Next already has
   * the visible ones. This covers the two that are about to become visible —
   * the neighbours in both directions — so a click never lands on a card that
   * is still decoding. Reviews with no portrait cost nothing here.
   */
  useEffect(() => {
    if (!revealed) return
    const wanted = [activeIndex, (activeIndex + 1) % total, (activeIndex - 1 + total) % total]
    for (const i of wanted) {
      const src = REVIEWS[i].image
      if (!src) continue
      const img = new window.Image()
      img.src = src
    }
  }, [revealed, activeIndex, total])

  /* --- entrance ----------------------------------------------------------- */
  /*
   * Same language as the System field: a short rise and fade, staggered, played
   * once on entry and never bound to scroll position. The composition arrives
   * before the words, and the controls land last.
   */
  const rise = (delay: number) =>
    reducedMotion
      ? { initial: { opacity: 0 }, animate: { opacity: revealed ? 1 : 0 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: 26 },
          animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
          transition: { duration: 0.7, ease: EASE_OUT, delay },
        }

  return (
    <div
      className="review-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Client reviews"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (gesture.current = null)}
      {...hoverProps}
    >
      {/* The stack. Announced as nothing — the review it shows is the text
          beside it, which is real content. */}
      <motion.div className="review-carousel-stack" {...rise(0.1)}>
        <ReviewStack activeIndex={activeIndex} reducedMotion={reducedMotion} />
      </motion.div>

      <div className="review-carousel-body">
        <motion.figure className="review-carousel-figure" {...rise(0.26)}>
          <ReviewContent activeIndex={activeIndex} reducedMotion={reducedMotion} />
        </motion.figure>

        <motion.div className="review-carousel-arrows" {...rise(0.4)}>
          <ReviewArrows onPrev={prev} onNext={next} />
          <ReviewPagination activeIndex={activeIndex} onSelect={go} />
        </motion.div>
      </div>

      {/*
        The one thing the visual carousel cannot convey: which review is
        showing, for anyone not looking at it. Polite so it does not interrupt.
      */}
      <p className="sr-only" aria-live="polite">
        <SiteText id="1740fb5a2095" value={"Testimonial "} source="components/reviews/ReviewCarousel.tsx"/>{activeIndex + 1} <SiteText id="b245540f9eb4" value={" of "} source="components/reviews/ReviewCarousel.tsx"/>{total}
      </p>
    </div>
  )
}

export default ReviewCarousel
