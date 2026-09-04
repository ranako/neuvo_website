'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

/**
 * Homepage — Showreel. Figma `Home Page` (0:81), y744.6–1376.6.
 *
 * This is the full-bleed feature card that precedes the Works grid; the Works
 * section proper is `Frame 221` (0:350), implemented in `Works.tsx`.
 *
 *  - card   `Rectangle 1` 0:151 — 1122.6x632, radius 31, 1px black border,
 *           the red 3D-fins render, object-cover
 *  - pill   `Frame 20`    0:152 — "All Work's" + cursor icon, at x184/y830
 *
 * `Rectangle 25` (0:139), a rounded gradient sheet of the same origin, sits
 * *behind* the card and is fully covered by it, so it is not rendered.
 *
 * Scroll choreography: the card approaches, then the stage *sticks* to the
 * viewport while the section's tall track scrolls past. The card grows to
 * cover the screen and holds there, and the Works section — a later sibling
 * with a higher z-index — slides up over the stuck card.
 *
 * Sticky rather than a ScrollTrigger pin: a pin's spacer sits in the flow and
 * the next section cannot overlap it, which is exactly what this layering
 * needs. Sticky releases on its own at the end of the track.
 */

/**
 * Resting card. Desktop keeps Figma's 16:9 at 1122.6/1280, capped so it always
 * fits the viewport. Phones get a portrait block instead: Figma has no mobile
 * frame, and a 16:9 card would need roughly 4x scale to cover a portrait
 * viewport, which would shred the image.
 */
const CARD_BOX = cn(
  'h-[78svh] w-[92vw]',
  'md:aspect-[16/9] md:h-auto md:w-[min(87.7vw,142svh)]'
)
/**
 * Share of the sticky travel spent growing to full screen. Deliberately short:
 * the full-bleed frame is the state this section is about, so it arrives early
 * and then holds while Works comes up over it.
 */
const SCALE_PORTION = 0.25
/** Figma card radius. Goes to 0 at full screen so the corners cannot leak. */
const CARD_RADIUS = 31
/**
 * Track height. The first 100svh is the sticky viewport; the rest is how far
 * the page scrolls while the card stays stuck.
 *
 * Works pulls up by exactly 100svh, which puts its top edge at the same scroll
 * position where the stage unsticks — so the card stays stuck until Works has
 * covered it completely, instead of sliding away from under it.
 */
const TRACK = 'h-[260svh]'

export function Showreel() {
  const isLoading = useAppStore((state) => state.isLoading)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const approachRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const approach = approachRef.current
    const card = cardRef.current
    if (!section || !stage || !approach || !card) return

    // Keeps measurements from churning when a mobile browser's chrome collapses.
    ScrollTrigger.config({ ignoreMobileResize: true })

    let cache = { w: 0, h: 0, scale: 1 }
    const coverScale = () => {
      // clientWidth/Height, not innerWidth/Height: the latter include the
      // scrollbar gutter, which the stage does not occupy, and the card would
      // land a few pixels short of the right edge.
      const { clientWidth: w, clientHeight: h } = document.documentElement
      // Recomputed whenever the viewport differs from the cached one, so a
      // resize is picked up on the very next scroll update. Correctness does
      // not depend on a resize event or a refresh having fired.
      if (w !== cache.w || h !== cache.h) {
        cache = {
          w,
          h,
          scale: Math.max(w / card.offsetWidth, h / card.offsetHeight) * 1.004,
        }
      }
      return cache.scale
    }

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Approach — rise and fade as the card comes up the page. No scale here:
      // it would multiply with the cover scale and leave a gap at the edges.
      // Set straight from progress so it always holds an exact value.
      const setApproach = (p: number) =>
        gsap.set(approach, { yPercent: 6 * (1 - p), opacity: 0.55 + 0.45 * p })

      ScrollTrigger.create({
        trigger: section,
        start: 'top 88%',
        end: 'top 15%',
        invalidateOnRefresh: true,
        onUpdate: (self) => setApproach(self.progress),
        onRefresh: (self) => setApproach(self.progress),
        onLeave: () => setApproach(1),
        onLeaveBack: () => setApproach(0),
      })

      // Grow to full screen over the first part of the sticky travel, then hold.
      const apply = (progress: number) => {
        if (progress > 0) setApproach(1)
        const p = Math.min(1, progress / SCALE_PORTION)
        gsap.set(card, {
          scale: 1 + (coverScale() - 1) * p,
          // Square off as it fills the screen — a 31px radius at cover would
          // show the page through all four corners.
          borderRadius: CARD_RADIUS * (1 - p),
        })
      }

      ScrollTrigger.create({
        trigger: section,
        // The span over which the stage is stuck: from the track's top hitting
        // the viewport top, to its bottom hitting the viewport bottom.
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      })
    })

    return () => mm.revert()
  }, [])

  // The cover factor is derived from the viewport, so a resize invalidates it.
  useEffect(() => {
    const de = document.documentElement
    let width = de.clientWidth
    let height = de.clientHeight
    let timer: ReturnType<typeof setTimeout>

    const onResize = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const { clientWidth, clientHeight } = de
        // Height-only jitter under ~120px is a mobile URL bar collapsing, which
        // should not re-measure. Anything else is a real viewport change.
        const changed =
          clientWidth !== width || Math.abs(clientHeight - height) > 120
        if (!changed) return
        width = clientWidth
        height = clientHeight
        ScrollTrigger.refresh()
      }, 150)
    }

    // A ResizeObserver as well as the events: it fires whenever the document
    // box actually changes — zoom, devtools docking, a driven viewport — cases
    // where a `resize` event is not guaranteed.
    const observer = new ResizeObserver(onResize)
    observer.observe(de)

    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [])

  // The loading screen locks scrolling, so the track would otherwise be
  // measured against a document that cannot scroll. Re-measure once it releases.
  useEffect(() => {
    if (isLoading) return
    const refresh = () => ScrollTrigger.refresh()
    const id = setTimeout(refresh, 0)
    window.addEventListener('load', refresh)
    return () => {
      clearTimeout(id)
      window.removeEventListener('load', refresh)
    }
  }, [isLoading])

  return (
    <section
      ref={sectionRef}
      className={cn('relative z-0 w-full bg-white', TRACK)}
      aria-labelledby="showreel-heading"
    >
      {/*
        The section's accessible name. It used to live on the "All Work's"
        pill's label, which is the only reason that id existed — with the pill
        gone this landmark would have had no name at all, so the heading is
        kept and hidden rather than dropped with the button.
      */}
      <h2 id="showreel-heading" className="sr-only">
        Selected work
      </h2>

      <div
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden"
      >
        <div ref={approachRef} className="relative will-change-transform">
          <div
            ref={cardRef}
            className={cn(
              'relative overflow-hidden rounded-[31px]',
              'border border-black bg-black will-change-transform',
              CARD_BOX
            )}
          >
            <Image
              src="/images/works/works-visual.png"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
              // Eager, not lazy: the card is the whole section, and a lazy
              // fetch shows a black rectangle through the approach.
              loading="eager"
            />
          </div>

        </div>
      </div>
    </section>
  )
}

export default Showreel
