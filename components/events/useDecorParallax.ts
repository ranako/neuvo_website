'use client'

import { useEffect, type RefObject } from 'react'

/**
 * Pointer parallax for the Recent Events background.
 *
 * WHY LAYERS, NOT ELEMENTS. Every shape in that background already owns its
 * `transform`: the blooms run a drift keyframe, the lines rebuild their own
 * rotation every frame, the orbits spin. Writing a pointer offset onto any of
 * them would be two authors on one property, and the running animation wins —
 * the offset would simply be discarded. So the offset goes on three wrapper
 * layers that have no animation of their own, and the shapes keep their
 * transforms untouched. One `transform` write per layer per frame, three in
 * total, however many shapes each layer holds.
 *
 * The layers move at different rates, so the field has depth: the soft blooms
 * sit furthest back and barely shift, the lines follow, and the small bright
 * balls travel most. They move WITH the pointer — the field leans toward it.
 *
 * Deliberately small. The brief is "not too much", and the largest excursion
 * here is 18px, reached only at the very edge of the section — enough to read
 * as the background noticing the cursor rather than chasing it.
 */

/**
 * Maximum travel in px at the section's edge, indexed by `data-par`.
 * 0 is the furthest layer.
 */
const DEPTH_PX = [6, 11, 18]

/**
 * Share of the remaining distance covered each frame. 0.075 settles in about
 * half a second — slow enough that a flick across the section does not snap,
 * fast enough that it never feels dragged behind the cursor.
 */
const FOLLOW = 0.075

/** Below this the layer is close enough that another frame buys nothing. */
const EPSILON = 0.0004

type Args = {
  rootRef: RefObject<HTMLElement | null>
  /** False for touch pointers and for reduced motion. */
  enabled: boolean
}

export function useDecorParallax({ rootRef, enabled }: Args) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return

    const layers = Array.from(
      root.querySelectorAll<HTMLElement>('[data-par]')
    ).map((el) => ({ el, depth: DEPTH_PX[Number(el.dataset.par)] ?? 0 }))
    if (!layers.length) return

    // Target and current, both normalised to -1..1 across the section.
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0
    let visible = false

    const frame = () => {
      raf = 0
      cx += (tx - cx) * FOLLOW
      cy += (ty - cy) * FOLLOW

      for (const { el, depth } of layers) {
        const x = (cx * depth).toFixed(2)
        const y = (cy * depth).toFixed(2)
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }

      // Idles out rather than holding a rAF open for a stationary pointer.
      if (Math.abs(tx - cx) > EPSILON || Math.abs(ty - cy) > EPSILON) {
        raf = requestAnimationFrame(frame)
      }
    }

    const wake = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame)
    }

    const onMove = (event: PointerEvent) => {
      if (!visible) return
      const r = root.getBoundingClientRect()
      if (!r.width || !r.height) return
      // Clamped, so a pointer outside the band parks the field at its edge
      // rather than running away with it.
      const nx = ((event.clientX - r.left) / r.width) * 2 - 1
      const ny = ((event.clientY - r.top) / r.height) * 2 - 1
      tx = Math.max(-1, Math.min(1, nx))
      ty = Math.max(-1, Math.min(1, ny))
      wake()
    }

    /*
     * Only while the band is on screen. The listener is passive and cheap but
     * the rAF is not, and this section sits at the foot of a long page.
     */
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        // Ease back to centre, so it is not still mid-lean when scrolled back.
        if (!visible) {
          tx = 0
          ty = 0
        }
        wake()
      },
      { threshold: 0 }
    )
    io.observe(root)

    window.addEventListener('pointermove', onMove, { passive: true })

    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
      for (const { el } of layers) el.style.removeProperty('transform')
    }
  }, [rootRef, enabled])
}
