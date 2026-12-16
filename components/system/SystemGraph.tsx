'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { useCallback, useEffect, useRef, useState } from 'react'
import { GraphAxisLabels } from '@/components/system/GraphAxisLabels'
import { GraphField } from '@/components/system/GraphField'
import { GraphVenn } from '@/components/system/GraphVenn'
import { MasteryLabel } from '@/components/system/MasteryLabel'
import { ServiceNode } from '@/components/system/ServiceNode'
import { useSystemOrbit,useContextPerimeter } from '@/components/system/useSystemOrbit'
import './system-orbit.css'
import { useSystemEntry } from '@/components/system/useSystemEntry'
import { POLAR_MIN_WIDTH, SERVICE_NODES } from '@/lib/system'

/**
 * The System field.
 *
 * Two interaction systems live here and they are kept completely separate:
 *
 *  1. The entrance — a paused GSAP timeline in `useSystemEntry`, started by an
 *     IntersectionObserver that fires once when the field is a quarter on
 *     screen, and disconnects. Scroll position never drives progress
 *     and scrolling back up does not replay it. It reproduces `refrence.mp4`
 *     as analysed in `animation_reference_pack/GRAPH_ANIMATION_ANALYSIS.md`:
 *     the Venn holds, merges, stretches into a barbell, collapses onto the
 *     axis, and the ecosystem builds around it. 3.8s.
 *  2. The hover — pointer-triggered, local to one node, and implemented
 *     entirely in CSS. No pointer state reaches React, so hovering cannot
 *     re-render anything, cannot restart the entrance, and the graph itself
 *     never moves.
 *
 * `data-revealed` publishes the resting state to CSS. `data-entry` suspends the
 * CSS entrance while the GSAP timeline owns the screen; the timeline clears
 * every property it wrote when it ends, so what remains is exactly the CSS
 * resting state the hover was built against.
 *
 * Under reduced motion no timeline is built at all: `revealed` and `settled`
 * are both set on mount and the CSS resting state is the first paint.
 *
 * Layout lives in `.system-graph` in globals.css. From 1024px up it is the
 * radial field on a 1440x700 canvas; below that the field is abandoned for a
 * stacked layout and the hover previews switch off.
 */

export function SystemGraph() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(false)
  const [settled, setSettled] = useState(false)
  useSystemOrbit(rootRef,settled)
  useContextPerimeter(rootRef,settled)

  // Reduced motion lands straight in the final state, so the reveal is the
  // first paint and there is nothing to suppress. Read in an effect rather
  // than during render, so the server and client agree on the first pass.
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) {
      setRevealed(true)
      setSettled(true)
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || revealed) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          setRevealed(true)
          // Once is once. Nothing here should fire twice, and the observer has
          // no further job.
          observer.disconnect()
        }
      },
      // 0.25, not the reference's 0.5: the field is 700 canvas units tall, so
      // half of it only clears the fold once it is nearly centred, and the
      // reveal should start as the graph arrives rather than after the reader
      // is already past it.
      { threshold: 0.25 }
    )

    observer.observe(root)
    return () => observer.disconnect()
  }, [revealed])

  /*
   * The entry animation is a GSAP timeline (see useSystemEntry). It runs once
   * the field is in view, owns the screen while `data-entry` is set, and calls
   * back when it has finished so `data-settled` can arm the hover.
   *
   * `settled` is the only handshake between the two systems. Hover is gated on
   * it and is otherwise untouched by any of this.
   */
  const handleSettled = useCallback(() => setSettled(true), [])

  /*
   * Below the field breakpoint the graph is a stacked list: there is no Venn,
   * no axis and no rings for the timeline to take apart, so it would just fade
   * the pills out and back over seven seconds. The final state is shown
   * directly instead.
   */
  const [canPlayEntry, setCanPlayEntry] = useState(false)
  useEffect(() => {
    const field = window.matchMedia(`(min-width: ${POLAR_MIN_WIDTH}px)`)
    setCanPlayEntry(field.matches)
  }, [])

  useEffect(() => {
    if (revealed && !canPlayEntry) setSettled(true)
  }, [revealed, canPlayEntry])

  useSystemEntry({
    rootRef,
    onSettled: handleSettled,
    // Reduced motion never builds the timeline — the CSS resting state is
    // already the final state, so there is nothing to play.
    enabled: revealed && !settled && canPlayEntry,
  })

  const groups = [
    {
      key: 'brand',
      label: 'Brand',
      nodes: SERVICE_NODES.filter((n) => n.side === 'brand' && n.tier === 'core'),
    },
    {
      key: 'product',
      label: 'Product',
      nodes: SERVICE_NODES.filter((n) => n.side === 'product' && n.tier === 'core'),
    },
  ]
  const context = SERVICE_NODES.filter((n) => n.tier === 'context')

  return (
    <div
      ref={rootRef}
      data-revealed={revealed || undefined}
      data-settled={settled || undefined}
      className="system-graph"
    >
      <GraphVenn />
      <GraphField />
      <GraphAxisLabels />
      <MasteryLabel />

      {/*
        The graph is information, so it is not hidden from assistive tech — only
        the rings and the axis are, inside GraphField. Left and right mean
        nothing without sight, so the two poles become two labelled lists, and
        the visible "Brand" / "Product" labels are the rendering of a structure
        that genuinely exists.

        Below 1024px those same group names become the visible headings of the
        stacked layout, which is why they are real elements rather than
        aria-label text alone.
      */}
      <h3 className="sr-only"><SiteText id="308b7f8c5b7e" value={"Our services"} source="components/system/SystemGraph.tsx"/></h3>

      {groups.map((group) => (
        <div key={group.key} className="system-group" data-side={group.key}>
          <p className="system-group-label font-grotesk font-medium" aria-hidden>
            <SiteText id="b10d65872678" value={group.label} source="components/system/SystemGraph.tsx"/>
          </p>
          <ul aria-label={group.label} className="system-list">
            {group.nodes.map((node) => (
              <ServiceNode key={node.id} node={node} />
            ))}
          </ul>
        </div>
      ))}

      {/* Related domains outside the studio's service offering. */}
      <div className="system-group system-group--context" data-side="context">
        <p className="system-group-label font-grotesk font-medium" aria-hidden>
          <SiteText id="0d9b0d779378" value={"Outside our focus"} source="components/system/SystemGraph.tsx"/></p>
        <ul aria-label="Related domains outside our services" className="system-list">
          {context.map((node) => (
            <ServiceNode key={node.id} node={node} />
          ))}
        </ul>
      </div>
    </div>
  )
}

export default SystemGraph
