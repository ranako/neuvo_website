'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import Image from 'next/image'
import { useState } from 'react'
import { cardLabel, type Review } from '@/lib/reviews'
import { cn } from '@/lib/utils'

/**
 * One card in the review stack — Figma `Rectangle 98` (0:86) and its siblings.
 *
 * Figma's cards are 233x233 with a 38px radius, `overflow: clip` and a fill of
 * `rgba(255,255,255,0.01)`: transparent windows waiting for a portrait, not
 * decorative boxes. The pink cast in the design comes from the section's own
 * glow behind them, which is why the card itself only carries the radius, the
 * clip and a hairline edge.
 *
 * No portrait is a supported state, not an error. Eight reviews with no files
 * on disk is where this section starts, so the fallback is a monogram on a
 * tinted panel rather than a broken image or a grey rectangle — and a file that
 * 404s at runtime lands in the same place via `onError`.
 */
export function ReviewCard({
  review,
  index,
  active,
  /** Only the front few cards are worth fetching eagerly. */
  eager,
}: {
  review: Review
  index: number
  active: boolean
  eager: boolean
}) {
  const [failed, setFailed] = useState(false)
  const src = failed ? undefined : review.image

  return (
    <div
      className={cn(
        'review-card',
        active ? 'review-card--active' : 'review-card--behind'
      )}
      // Decorative: the review it belongs to is announced as text alongside.
      aria-hidden
    >
      {src ? (
        <SiteElement component={Image} cmsId="478ec312dace" cmsSource="components/reviews/ReviewCard.tsx"
          src={src}
          alt=""
          fill
          // The stack is at most half the viewport and the active card is the
          // biggest thing in it; background cards render at roughly half that.
          sizes="(max-width: 1023px) 70vw, 33vw"
          className="review-card-image"
          priority={active}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          draggable={false}
        />
      ) : (
        <span className="review-card-monogram font-grotesk">
          <SiteText id="d71ff8087017" value={cardLabel(review, index)} source="components/reviews/ReviewCard.tsx"/>
        </span>
      )}
    </div>
  )
}

export default ReviewCard
