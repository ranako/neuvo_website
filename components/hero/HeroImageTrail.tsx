'use client'

import { useEffect, useRef, type RefObject } from 'react'
import ImageTrail from '@/components/hero/ImageTrail'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * The Hero's Image Trail layer.
 *
 * Everything specific to THIS page lives here so the vendored React Bits
 * component stays upstream's. Three problems get solved:
 *
 * 1. POINTER EVENTS. Upstream binds `mousemove` to its own container, which
 *    works in its demo because nothing sits on top. Here the Hero's CTA, the
 *    "Say Hello" button and the headline are all above it, so the container
 *    cannot be hit-testable — it would swallow clicks. It therefore keeps
 *    `pointer-events: none`, and this component forwards the Hero section's own
 *    pointer moves to it with `dispatchEvent`.
 *
 *    That works because `pointer-events: none` only removes an element from
 *    HIT-TESTING; a dispatched event is still delivered to its listeners.
 *    Verified in-browser before this was written. So the trail follows the
 *    cursor everywhere in the Hero — over the headline and over the buttons —
 *    while every button keeps its full hit area, hover scale and focus ring.
 *
 * 2. LAYERING. Upstream's root carries `z-[100]`. The Hero is
 *    `position: relative` with `z-index: auto`, so it is NOT a stacking
 *    context, and that 100 would resolve in the ROOT stacking context — above
 *    the nav overlay (z-40/50) and the header (z-50). The wrapper below is
 *    `isolate`, which makes it a stacking context so any z-index inside is
 *    scoped to it, and `z-[1]`, which places the whole layer above the Hero's
 *    dot grid (z-0) but below its copy (z-10) and top bar (z-20). Images pass
 *    BEHIND the headline; the Hero's own layering is not touched.
 *
 * 3. WHEN IT RUNS. Mouse pointers only, and never under reduced motion — the
 *    same two-question split Works and Recent Events make. Returning null
 *    rather than rendering-and-hiding means SSR and first paint emit nothing,
 *    so the Hero's entrance animations are untouched.
 *
 * Containment needs no work: the Hero already has `overflow: hidden`, so tiles
 * are clipped at its edges and cannot bleed into the section below.
 */

/**
 * Trail images.
 *
 * The project's own work images, resized to 380px WebP (~41KB for all six,
 * down from 3.7MB of PNG). Upstream loads these as CSS `background-image`,
 * which bypasses next/image entirely — no format negotiation and no resizing —
 * so the derivatives are pre-built rather than served through the optimiser.
 *
 * Ordered so consecutive tiles are visibly different rather than two crops of
 * the same project in a row. Module-level and passed by reference, NOT spread
 * at the call site: upstream keys its effect on `items`, so a fresh array
 * identity each render would tear the trail down and rebuild it.
 */
const TRAIL_IMAGES: string[] = [
  '/images/hero/trail/works-visual.webp',
  '/images/hero/trail/olan-02.webp',
  '/images/hero/trail/meridian.webp',
  '/images/hero/trail/olan-04.webp',
  '/images/hero/trail/olan-03.webp',
  '/images/hero/trail/olan-05.webp',
]

type Props = {
  /** The Hero section. Its pointer moves drive the trail. */
  hostRef: RefObject<HTMLElement | null>
}

export function HeroImageTrail({ hostRef }: Props) {
  const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reducedMotion = useReducedMotion()
  const enabled = hasMouse && !reducedMotion

  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    const wrapper = wrapperRef.current
    if (!enabled || !host || !wrapper) return

    // Upstream's root is the wrapper's only child, and the element its
    // listeners are bound to.
    const target = wrapper.firstElementChild
    if (!target) return

    const forward = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      target.dispatchEvent(
        new MouseEvent('mousemove', {
          clientX: event.clientX,
          clientY: event.clientY,
          bubbles: false,
        })
      )
    }

    host.addEventListener('pointermove', forward, { passive: true })
    return () => host.removeEventListener('pointermove', forward)
  }, [enabled, hostRef])

  if (!enabled) return null

  return (
    <div
      aria-hidden
      ref={wrapperRef}
      className="pointer-events-none absolute inset-0 z-[1] isolate"
    >
      <ImageTrail items={TRAIL_IMAGES} variant={1} />
    </div>
  )
}

export default HeroImageTrail
