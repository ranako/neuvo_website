'use client'

import { motion } from 'motion/react'
import { ReviewCard } from '@/components/reviews/ReviewCard'
import { CARD_DECOR, REVIEWS, VISIBLE_CARDS, distanceFrom, slotFor } from '@/lib/reviews'

/**
 * The lattice of client portraits — Figma's field of rounded squares (`0:85`),
 * read as the reviews themselves rather than as decoration.
 *
 * Every review has exactly one card, mounted for the life of the section. What
 * changes on navigation is which LATTICE SLOT each card occupies: the review
 * one step ahead of the active one takes slot 0, the next takes slot 1, and so
 * on (`slotFor`). The elements persist and only their targets change, so on
 * every advance the whole field steps one place along the lattice — the cards
 * travel between columns instead of disappearing and reappearing.
 *
 * `transform` and `opacity` only. Slot boxes are all the size of the active
 * card and `scale` sets how big each one looks, so a card moving from the
 * narrow left column into the centre never animates width or height and the
 * rearrangement stays on the compositor.
 */
export function ReviewStack({
  activeIndex,
  reducedMotion,
}: {
  activeIndex: number
  reducedMotion: boolean
}) {
  const total = REVIEWS.length

  return (
    <div className="review-stack">
      {/* Boxes the carousel never walks through. They finish the columns so
          the field does not stop dead at the edge of the composition. */}
      {CARD_DECOR.map((slot, i) => (
        <span
          key={`decor-${i}`}
          aria-hidden
          className="review-stack-slot review-stack-slot--decor"
          style={{
            zIndex: slot.z,
            opacity: slot.opacity,
            transform: `translate(${slot.x}%, ${slot.y}%) scale(${slot.scale})`,
          }}
        />
      ))}

      {REVIEWS.map((review, index) => {
        const distance = distanceFrom(index, activeIndex, total)
        const slot = slotFor(distance)

        return (
          <motion.div
            key={review.id}
            className="review-stack-slot"
            style={{ zIndex: slot.z }}
            animate={{
              x: `${slot.x}%`,
              y: `${slot.y}%`,
              scale: slot.scale,
              rotate: reducedMotion ? 0 : slot.rotate,
              opacity: slot.opacity,
            }}
            initial={false}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    /*
                     * A soft spring rather than a tween. The strong ease-out
                     * the project uses for entrances is right for something
                     * arriving once, but on a move that repeats every five
                     * seconds it reads as a snap; a spring damped just short of
                     * overshoot decelerates into place instead.
                     *
                     * Staggered by depth so the lattice settles as one system,
                     * front cards first, rather than every card at once.
                     */
                    type: 'spring',
                    stiffness: 52,
                    damping: 20,
                    mass: 1,
                    delay: Math.min(distance, VISIBLE_CARDS) * 0.04,
                  }
            }
          >
            <ReviewCard
              review={review}
              index={index}
              active={distance === 0}
              eager={distance <= 2 || distance === total - 1}
            />
          </motion.div>
        )
      })}
    </div>
  )
}

export default ReviewStack
