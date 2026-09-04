'use client'

import { useEffect, useLayoutEffect, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'
import { EVENTS_TIMING as T, LOOP_ANIMATION } from '@/lib/events'

/**
 * The Recent Events entrance.
 *
 * A MASTER timeline built from five child timelines — header, card, details,
 * QR, CTA — placed at explicit times, with labels at every boundary. The
 * children exist so each group is one unit that can be retimed by moving a
 * single number, and so the master can hold and reset the whole composition
 * rather than ten unrelated tweens.
 *
 *   0.00  enter        header: label -> title -> standfirst -> pill
 *   0.60               card surface
 *   0.85               details: heading -> blurb -> meta -> contact
 *   1.45               QR panel
 *   1.80               CTA group
 *   2.40  complete     the exact final state, nothing still moving
 *   4.20  holdEnd      after a 1.8s hold
 *   4.90  (repeat)     after a 0.7s reset
 *
 * THE LOOP ONLY RESTARTS FROM `complete`. The hold begins after the last tween
 * of the last child has finished, so nothing can be caught mid-entrance — not
 * the card, not the QR panel, not the CTA.
 *
 * The reset is a short, deliberate fade back to the pre-entry state, NOT the
 * entrance played backwards. Reversing a 2.4s assembly made the section look
 * like it was endlessly appearing and disappearing; this reads as the
 * composition being cleared before it rebuilds.
 *
 * NO DRIFT. `PRE` is the single definition of the pre-entry state: the master
 * `set`s it at time 0 and the reset child tweens back to the same numbers, so
 * every cycle starts from identical absolute values. Nothing is relative,
 * nothing accumulates, and there is no `from` tween whose start depends on
 * where the last cycle left off.
 *
 * Transform and opacity only — no springs, no overshoot, no rotation, and
 * nothing moving once the entrance is done.
 *
 * ARMING IS SEPARATE FROM PLAYING. `armed` applies the pre-entry state at
 * first paint; `enabled` starts the timeline once the band is actually on
 * screen. They are two different moments and conflating them is what makes a
 * late-triggered entrance flash.
 */

/** The pre-entry state, and the only place it is defined. */
const PRE: Record<string, gsap.TweenVars> = {
  label: { opacity: 0, y: 14 },
  title: { opacity: 0, y: 30 },
  standfirst: { opacity: 0, y: 16 },
  // The one place any scale is used, and 0.94 is as far as it goes.
  button: { opacity: 0, y: 18, scale: 0.94 },
  card: { opacity: 0, y: 26 },
  heading: { opacity: 0, y: 18 },
  blurb: { opacity: 0, y: 14 },
  meta: { opacity: 0, y: 16 },
  contact: { opacity: 0, y: 16 },
  qr: { opacity: 0, y: 20, scale: 0.97 },
  cta: { opacity: 0, y: 20 },
}

/** Where every element ends up. Identical to the static design. */
const FINAL: gsap.TweenVars = { opacity: 1, y: 0, scale: 1 }

const ENTER_EASE = 'power3.out'
const RESET_EASE = 'power2.inOut'

type Args = {
  rootRef: RefObject<HTMLElement | null>
  /**
   * True as soon as we know the entrance WILL run — which is not the same
   * moment as running it. See the arming effect.
   */
  armed: boolean
  /** True once the section has been seen. */
  enabled: boolean
  /** Called when a play-once run finishes; never called in loop mode. */
  onSettled?: () => void
}

export function useEventsEntry({ rootRef, armed, enabled, onSettled }: Args) {
  /*
   * Arming: hold the composition at `PRE` from first paint, long before it
   * plays.
   *
   * Without this the section renders fully composed and only hides itself when
   * the trigger fires. That was invisible while the trigger fired at the
   * viewport's bottom edge, but the section now rides up over a pinned Client
   * Reviews and does not start until it is half shown — so the reader would
   * watch a finished section blink back to nothing and rebuild.
   *
   * Same `PRE`, so the hand-off to the master timeline (which `set`s these
   * exact values at time 0) changes nothing on screen. `useLayoutEffect`
   * because a deep link to #recent-events would otherwise paint the composed
   * section for one frame before hiding it.
   */
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !armed) return

    const q = gsap.utils.selector(root)
    const ctx = gsap.context(() => {
      Object.keys(PRE).forEach((key) => {
        const nodes = q(`[data-ev="${key}"]`)
        if (nodes.length) gsap.set(nodes, PRE[key])
      })
    }, root)

    return () => ctx.revert()
  }, [rootRef, armed])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return

    const q = gsap.utils.selector(root)
    const ctx = gsap.context(() => {
      const el = (key: string) => q(`[data-ev="${key}"]`)
      const groups = Object.keys(PRE).map((k) => ({ key: k, nodes: el(k) }))
      const all = groups.flatMap((g) => g.nodes)
      if (!all.length) return

      /* ---- child timelines ------------------------------------------------ */

      /** header — the label leads, the title overlaps it, the pill lands last. */
      const header = gsap.timeline()
      header
        .to(el('label'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0)
        .to(el('title'), { ...FINAL, duration: 0.7, ease: ENTER_EASE }, 0.15)
        .to(el('standfirst'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0.38)
        .to(el('button'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0.52)

      /** card — the surface arrives before anything inside it. */
      const card = gsap.timeline()
      card.to(el('card'), { ...FINAL, duration: 0.7, ease: ENTER_EASE }, 0)

      /** details — resolves top to bottom inside the card. */
      const details = gsap.timeline()
      details
        .to(el('heading'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0)
        .to(el('blurb'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0.12)
        .to(el('meta'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0.26)
        .to(el('contact'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0.38)

      /** QR panel — part of the card's composition, so it follows the details. */
      const qr = gsap.timeline()
      qr.to(el('qr'), { ...FINAL, duration: 0.65, ease: ENTER_EASE }, 0)

      /** CTA — the last thing to land. */
      const cta = gsap.timeline()
      cta.to(el('cta'), { ...FINAL, duration: 0.6, ease: ENTER_EASE }, 0)

      /* ---- master --------------------------------------------------------- */

      const master = gsap.timeline({
        paused: true,
        repeat: LOOP_ANIMATION ? -1 : 0,
        onComplete: () => {
          // Unreachable while looping — an infinite timeline never completes.
          gsap.set(all, { clearProps: 'opacity,transform' })
          all.forEach((node) => {
            if ((node as HTMLElement).getAttribute('style') === '') {
              ;(node as HTMLElement).removeAttribute('style')
            }
          })
          root.setAttribute('data-events-settled', 'true')
          onSettled?.()
        },
      })

      /*
       * Absolute values at time 0, re-applied on every repeat. This is what
       * makes each cycle start identically rather than from wherever the last
       * one finished.
       */
      groups.forEach(({ key, nodes }) => {
        if (nodes.length) master.set(nodes, PRE[key], 0)
      })

      master
        .addLabel('enter', 0)
        .add(header, T.HEADER_AT)
        .add(card, T.CARD_AT)
        .add(details, T.DETAILS_AT)
        .add(qr, T.QR_AT)
        .add(cta, T.CTA_AT)
        .addLabel('complete', T.COMPLETE_AT)
        // An empty tween pins the end of the entrance, so the hold measures
        // from the finished composition and not from the last tween's tail.
        .to({}, { duration: 0.01 }, T.COMPLETE_AT - 0.01)
        .addLabel('holdEnd', T.COMPLETE_AT + T.HOLD)

      if (LOOP_ANIMATION) {
        /*
         * The reset. A single short pass back to `PRE`, faintly staggered from
         * the bottom of the composition upward so it reads as clearing rather
         * than as a hard cut, and landing on exactly the values the master
         * sets at time 0 — which is why the repeat boundary is invisible.
         */
        const reset = gsap.timeline()
        const order = ['cta', 'qr', 'contact', 'meta', 'blurb', 'heading', 'card', 'button', 'standfirst', 'title', 'label']
        order.forEach((key, i) => {
          const nodes = el(key)
          if (!nodes.length) return
          reset.to(
            nodes,
            { ...PRE[key], duration: T.RESET, ease: RESET_EASE },
            i * 0.022
          )
        })
        master.add(reset, 'holdEnd').addLabel('cycleEnd')
      }

      root.setAttribute('data-events-running', 'true')
      master.play(0)

      // Development only, so the sequence can be scrubbed and the labels
      // inspected. Mirrors how the System entrance exposes its timeline.
      if (process.env.NODE_ENV === 'development') {
        ;(window as unknown as { eventsTimeline?: gsap.core.Timeline }).eventsTimeline =
          master
      }
    }, root)

    return () => ctx.revert()
  }, [rootRef, enabled, onSettled])
}
