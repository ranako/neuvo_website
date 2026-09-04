'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { REVIEWS } from '@/lib/reviews'
import { cn } from '@/lib/utils'

/**
 * Arrows — Figma `0:122`/`0:123`, 59px circles with a 46px glyph, sitting side
 * by side under the attribution.
 *
 * Real buttons, so they are focusable and operable from the keyboard for free.
 * The visible focus ring is the site's, not the browser default.
 */
export function ReviewArrows({
  onPrev,
  onNext,
}: {
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <div className="review-arrows">
      <button
        type="button"
        className="review-arrow hv hv--centre"
        onClick={onPrev}
        aria-label="Previous testimonial"
      >
        <ChevronLeft aria-hidden strokeWidth={2.25} />
      </button>
      <button
        type="button"
        className="review-arrow hv hv--centre"
        onClick={onNext}
        aria-label="Next testimonial"
      >
        <ChevronRight aria-hidden strokeWidth={2.25} />
      </button>
    </div>
  )
}

/**
 * Pagination — Figma `0:134` (the active state, a 33x10 black bar at radius 5)
 * and `0:132`/`0:133` (11px dots).
 *
 * One control per review, eight in total. The active one is a bar rather than a
 * larger dot, which is Figma's own way of keeping the row quiet at this size —
 * eight equal circles would compete with the arrows beside them.
 *
 * `aria-current` carries the state rather than colour alone, and the hit area
 * is padded well past the 10px visual so it stays usable on touch.
 */
export function ReviewPagination({
  activeIndex,
  onSelect,
}: {
  activeIndex: number
  onSelect: (index: number) => void
}) {
  return (
    <div className="review-dots" role="tablist" aria-label="Choose a testimonial">
      {REVIEWS.map((review, index) => {
        const active = index === activeIndex
        return (
          <button
            key={review.id}
            type="button"
            role="tab"
            className={cn('review-dot', active && 'review-dot--active')}
            // The mark carries the section's centre fill; see `.review-dot-mark`
            // in globals.css. The active dot is already full ink, so it is
            // deliberately left out of it.
            aria-selected={active}
            aria-current={active ? 'true' : undefined}
            aria-label={`Testimonial ${index + 1} of ${REVIEWS.length}`}
            onClick={() => onSelect(index)}
          >
            <span aria-hidden className="review-dot-mark" />
          </button>
        )
      })}
    </div>
  )
}
