'use client'

import { useEffect, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'
import {
  ENTRY,
  MORPH_DURATION,
  VENN_SHAPE,
  lensPath,
  sampleMorph,
  silhouette,
} from '@/lib/system'

/**
 * The GRAPH entry animation.
 *
 * One paused timeline, built when the field reaches the viewport, played once,
 * then disposed. It animates the graph and nothing else: the section heading
 * and the paragraph above it are untouched by anything in this file.
 *
 * It is also completely separate from the hover system, which is pure CSS and
 * gated on `data-settled` — an attribute set only when this timeline finishes.
 * Hover therefore cannot fire mid-entrance, and none of its code is involved
 * here. The handshake is one attribute in each direction:
 *
 *     graphEntryTimeline  →  finished  →  data-settled  →  CSS hover takes over
 *
 * Choreography is measured frame-by-frame from
 * `animation_match_loop_pack/reference_100ms` — see
 * `animation_reference_pack/GRAPH_ANIMATION_ANALYSIS.md`. Beats below are
 * timeline seconds; the morph starts at 1.80 and everything after it is quoted
 * relative to that, because the morph start is where the two animations have
 * to agree. Absolute times differ between the recordings only because each
 * site triggers at a different scroll position.
 *
 *   0.00  the Venn fades up: two overlapping circles, Brand / Mastery Area /
 *         Product labelled inside them
 *   0.25  holds, completely static, for 1.55s
 *   1.80  the circles part and the lens dissolves        rel  0.00
 *   2.03  Brand / Product return OUTSIDE the shape            0.23
 *   2.13  the second Mastery Area label, above the axis        0.33
 *   2.15  the real dotted axis takes over underneath           0.35
 *   2.17  icon chips pop in, staggered                         0.37
 *   2.70  context nodes                                        0.90
 *   2.95  chips expand into pills, staggered                   1.15
 *   3.40  the silhouette reaches the end caps                  1.60
 *   3.90  settled; the timeline clears everything it wrote     2.10
 *
 * The final state is NOT built here. It is the section's existing CSS resting
 * state; `data-entry` suspends the CSS entrance while the timeline owns the
 * screen, and everything it wrote is removed on completion, so the resting
 * state — and the hover built on top of it — is exactly what it was.
 */

type Args = {
  rootRef: RefObject<HTMLDivElement | null>
  /** Set once the timeline finishes; gates the hover interaction. */
  onSettled: () => void
  /** False when the field is not mounted in its desktop form. */
  enabled: boolean
}

export function useSystemEntry({ rootRef, onSettled, enabled }: Args) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return

    const q = gsap.utils.selector(root)
    const ctx = gsap.context(() => {
      const coreReveals = q('.system-node[data-tier="core"] .system-node-reveal')
      const coreLabels = q('.system-node[data-tier="core"] .pill-reveal')
      const contextReveals = q('.system-node[data-tier="context"] .system-node-reveal')
      const rings = q('.system-ring, .system-glow')
      const axis = q('.system-axis')
      const caps = q('.system-axis-cap')
      const poles = q('.system-axis-label')
      const mastery = q('.system-mastery')
      const blobs = q('[data-venn-blobs]')
      const halves = q('[data-venn-left], [data-venn-right]')
      const lens = q('[data-venn-lens]')
      const vennLabels = q('[data-venn-labels]')
      const vennPoles = q('[data-venn-pole]')
      const vennMastery = q('[data-venn-mastery]')
      const left = q('[data-venn-left]')
      const right = q('[data-venn-right]')

      /*
       * The silhouette is redrawn every frame from the measured reference
       * track rather than tweened between fixed paths or driven by fitted
       * eases. `head.t` is the only animated value — seconds since the morph
       * started — and `sampleMorph` returns the radius, separation and waist
       * the reference had at that instant.
       *
       * This replaced three separate tweens with three different eases. They
       * could not be made to agree with the measurement at the same time: the
       * waist collapses in 0.3s, separation is 98% done by 0.7s, and the
       * radius takes the full 1.6s. Sampling removes the fitting error.
       */
      const head = { t: 0 }
      const draw = () => {
        const shape = head.t <= 0 ? VENN_SHAPE : sampleMorph(head.t)
        const dLeft = silhouette(-1, shape)
        const dRight = silhouette(1, shape)
        left.forEach((el) => el.setAttribute('d', dLeft))
        right.forEach((el) => el.setAttribute('d', dRight))
        const dLens = lensPath(shape)
        lens.forEach((el) => el.setAttribute('d', dLens))
      }

      const graphEntryTimeline = gsap.timeline({
        paused: true,
        onComplete: () => {
          /*
           * Hand the final state back to CSS untouched.
           *
           * clearProps alone was not enough for the label columns: they are
           * driven with set + to, and `grid-template-columns: 0fr` survived the
           * clear, leaving every pill collapsed to a chip in the resting state.
           * The properties the timeline wrote are therefore also removed
           * explicitly.
           */
          const touched = [
            coreReveals, coreLabels, contextReveals, rings, axis, caps,
            poles, mastery, blobs, halves, lens, vennLabels, vennPoles,
            vennMastery,
          ]
          /*
           * Named properties, NOT `clearProps: 'all'`. "all" wipes every
           * inline declaration, including the CSS custom properties the
           * components set to position themselves — `--lx`/`--ly` on the pole
           * labels and `--mx`/`--my` on the Mastery caption. Clearing those
           * left `left`/`top` with nothing to resolve against, and Brand,
           * Product and Mastery Area all stacked in the top-left corner of the
           * field. Only what this timeline actually wrote gets cleared.
           */
          gsap.set(touched, {
            clearProps: 'opacity,transform,transformOrigin,transformBox,gridTemplateColumns',
          })
          touched.flat().forEach((el) => {
            const node = el as HTMLElement
            /*
             * clearProps misses two things. `grid-template-columns` survives it
             * — which left every pill collapsed to a chip — and on SVG elements
             * GSAP leaves `transform-origin: 0px 0px` behind, which would
             * override the `transform-box: fill-box; transform-origin: center`
             * the rings and caps rely on.
             */
            for (const prop of [
              'grid-template-columns',
              'opacity',
              'transform',
              'transform-origin',
              'transform-box',
            ]) {
              node.style?.removeProperty(prop)
            }
            if (node.getAttribute?.('style') === '') node.removeAttribute('style')
          })
          root.removeAttribute('data-entry')
          onSettled()
        },
      })

      const tl = graphEntryTimeline
      const settleEnd = ENTRY.MORPH_AT + MORPH_DURATION

      /*
       * Every positioned element in the field is centred with
       * `transform: translate(-50%, -50%)`. GSAP decomposes that computed
       * matrix into a pixel x/y, so tweening `x` would overwrite the centring
       * and shift each node by half its own size. Restating the centring as
       * xPercent/yPercent — with x/y explicitly zeroed so the decomposed pixel
       * offset is not applied twice — hands GSAP the whole transform and
       * leaves x/y free to animate. `clearProps` gives it back to CSS at the
       * end.
       */
      const CENTRED = { xPercent: -50, yPercent: -50, x: 0, y: 0 }

      // ---- t 0.00 — nothing but the Venn -----------------------------------
      tl.set([coreReveals, contextReveals, rings, axis, caps, poles, mastery], {
        opacity: 0,
      })
        .set(coreReveals, { ...CENTRED, scale: ENTRY.CHIP_FROM })
        // Context nodes arrive translating inward — the CSS entrance's move,
        // kept so the two paths look the same.
        .set(contextReveals, {
          ...CENTRED,
          scale: 0.9,
          x: (i: number, el: Element) =>
            el.closest('.system-node')?.getAttribute('data-side') === 'product' ? -46 : 46,
        })
        .set(coreLabels, { gridTemplateColumns: '0fr' })
        // The poles ride outward as they arrive, as in the reference.
        .set(poles, {
          ...CENTRED,
          scale: 0.94,
          x: (i: number, el: Element) =>
            el.getAttribute('data-axis-side') === 'product'
              ? -ENTRY.POLES_TRAVEL
              : ENTRY.POLES_TRAVEL,
        })
        .set(mastery, { ...CENTRED, y: 8 })
        .set([blobs, vennLabels], { opacity: 0 })
        .set([lens, vennPoles, vennMastery], { opacity: 1 })
        .add(draw)

      // The Venn fades up, then holds — the longest beat in the reference.
      tl.to([blobs, vennLabels], { opacity: 1, duration: ENTRY.VENN_IN, ease: 'none' }, 0)

      // ---- the morph: one linear playhead over the measured track ----------
      // Linear on purpose. All the shaping lives in the track, so an ease here
      // would distort a curve that is already correct.
      tl.to(
        head,
        { t: MORPH_DURATION, duration: MORPH_DURATION, ease: 'none', onUpdate: draw },
        ENTRY.MORPH_AT
      )
        // The lens goes as soon as the circles part — the reference's merged
        // form is one uniform tone.
        .to(lens, { opacity: 0, duration: 0.07, ease: 'none' }, ENTRY.MORPH_AT)
        .to(vennPoles, { opacity: 0, duration: 0.08, ease: 'none' }, ENTRY.MORPH_AT)
        // Mastery Area survives the merge by a beat, as in the reference.
        .to(vennMastery, { opacity: 0, duration: 0.12, ease: 'none' }, ENTRY.MORPH_AT + 0.07)

      // ---- rel +0.23 — Brand / Product return, outside the shape -----------
      tl.to(
        poles,
        { opacity: 1, x: 0, scale: 1, duration: ENTRY.POLES, ease: 'power2.out' },
        ENTRY.POLES_AT
      )

      // ---- rel +0.33 — the second Mastery Area label, above the axis --------
      // The other Mastery Area — the white one inside the lens — has been gone
      // since 1.82. These are two separate elements and never overlap.
      tl.to(
        mastery,
        { opacity: 1, y: 0, duration: ENTRY.MASTERY, ease: 'power2.out' },
        ENTRY.MASTERY_AT
      )

      // ---- rel +0.35 — the real axis takes over underneath -----------------
      tl.to(axis, { opacity: 1, duration: ENTRY.AXIS, ease: 'power2.out' }, ENTRY.AXIS_AT)
        /*
         * The rings are the one place this deliberately parts from the
         * reference, which never shows them. They belong to the resting state,
         * so they arrive last and slowly, under the finished composition,
         * rather than sitting behind the morph as they used to.
         */
        .to(rings, { opacity: 1, duration: ENTRY.RINGS, ease: 'power1.out' }, ENTRY.RINGS_AT)
        .to(caps, { opacity: 1, duration: 0.3, ease: 'power2.out' }, settleEnd - 0.2)
        /*
         * The dark silhouette bows out only once it is small enough to read as
         * the cap — starting the fade earlier left a washed-out grey bulb at
         * half opacity in the middle of the shrink. By here the two are the
         * same dot in the same place, so the crossfade to the red cap is the
         * shape arriving rather than a dissolve.
         */
        .to(blobs, { opacity: 0, duration: 0.3, ease: 'none' }, settleEnd - 0.2)

      // ---- rel +0.37 — icon chips ------------------------------------------
      tl.to(
        coreReveals,
        {
          opacity: 1,
          scale: 1,
          duration: ENTRY.CHIP,
          ease: 'back.out(1.5)',
          stagger: ENTRY.CHIP_STAGGER,
        },
        ENTRY.CHIPS_AT
      )

      // ---- rel +0.90 — context nodes ---------------------------------------
      tl.to(
        contextReveals,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: ENTRY.CONTEXT,
          ease: 'power2.out',
          stagger: ENTRY.CONTEXT_STAGGER,
        },
        ENTRY.CONTEXT_AT
      )

      // ---- rel +1.15 — chips expand into pills ------------------------------
      // set + to rather than fromTo: fromTo renders its "from" at build time,
      // which collapsed the pills before the timeline had even started.
      tl.to(
        coreLabels,
        {
          gridTemplateColumns: '1fr',
          duration: ENTRY.EXPAND,
          ease: 'power2.out',
          stagger: ENTRY.EXPAND_STAGGER,
        },
        ENTRY.EXPAND_AT
      )

      // Hold the exact end time so the duration matches the analysis.
      tl.to({}, { duration: 0.01 }, ENTRY.TOTAL - 0.01)

      root.setAttribute('data-entry', 'true')
      tl.play(0)

      // Exposed in development only, so the choreography can be scrubbed and
      // compared frame-by-frame against the reference. Mirrors how lib/gsap.ts
      // exposes ScrollTrigger in dev.
      if (process.env.NODE_ENV === 'development') {
        ;(window as unknown as { graphEntryTimeline?: gsap.core.Timeline }).graphEntryTimeline =
          graphEntryTimeline
      }
    }, root)

    return () => ctx.revert()
  }, [rootRef, onSettled, enabled])
}
