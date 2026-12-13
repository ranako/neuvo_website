'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { AnimatePresence, motion } from 'motion/react'
import { EASE_OUT } from '@/lib/motion'
import { REVIEWS } from '@/lib/reviews'
import { cn } from '@/lib/utils'

/**
 * The testimonial text — Figma quote mark `0:119`, quote `0:118`, name `0:120`,
 * role `0:121`.
 *
 * Quote mark, quote, name and role are ONE keyed block, not four animated
 * elements. That is deliberate: it makes the desynchronised state the brief
 * warns about — one client's photo above another's words — structurally
 * impossible rather than something the timings have to avoid. The mark fades
 * with its own review for the same reason.
 *
 * `mode="wait"` with a short exit: a burst of clicks exits the current block
 * and enters the latest one, never the intermediates, so the animation cannot
 * build a queue.
 *
 * The block reserves its height so a shorter review does not shorten the
 * column and shift the controls below it.
 */

/**
 * Figma `0:118` sets 24px on a 1280 frame, which is 27px once scaled to 1440 —
 * the earlier clamp topped out at 22px and read small for the section's only
 * body copy.
 */
const QUOTE_SIZE = 'text-[clamp(1.0625rem,1.9vw,1.6875rem)]'
/** Figma `0:120` at 24px/1280, bold, and a step above the quote for hierarchy. */
const NAME_SIZE = 'text-[clamp(1.125rem,2.1vw,1.875rem)]'
/**
 * Figma sets the role at 11px, below this site's smallest body size and
 * uncomfortable at 1440. Stepped up, and still the quietest line in the block.
 */
const ROLE_SIZE = 'text-[clamp(0.8125rem,1.05vw,0.9375rem)]'

export function ReviewContent({
  activeIndex,
  reducedMotion,
}: {
  activeIndex: number
  reducedMotion: boolean
}) {
  const review = REVIEWS[activeIndex]

  return (
    <div className="review-content">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={review.id}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{
            duration: reducedMotion ? 0.12 : 0.26,
            ease: EASE_OUT,
          }}
        >
          {/* Figma `0:119` — decorative, so the real quote stays a <blockquote>
              and screen readers do not read a stray glyph. */}
          <span aria-hidden className="review-mark font-grotesk">
            <SiteText id="07c69b18dc86" value={"“"} source="components/reviews/ReviewContent.tsx"/></span>

          <blockquote
            className={cn(
              'review-quote font-grotesk font-normal text-black',
              QUOTE_SIZE,
              'leading-[1.45]'
            )}
          >
            <SiteText id="fe8cdd177105" value={review.quote} source="components/reviews/ReviewContent.tsx"/>
          </blockquote>

          <figcaption className="review-attribution">
            <span
              className={cn(
                'review-name font-grotesk font-bold text-black',
                NAME_SIZE,
                'leading-[1.24]'
              )}
            >
              <SiteText id="7477dccf67a5" value={review.name} source="components/reviews/ReviewContent.tsx"/>
            </span>
            <span
              className={cn(
                'review-role font-grotesk font-normal',
                ROLE_SIZE,
                'leading-[1.5]'
              )}
            >
              <SiteText id="4b6efdc88af7" value={review.designation} source="components/reviews/ReviewContent.tsx"/>
              <SiteText id="eade97078be9" value={review.company ? ` at ${review.company}` : ''} source="components/reviews/ReviewContent.tsx"/>
            </span>
          </figcaption>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default ReviewContent
