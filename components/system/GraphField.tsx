'use client'

import { GRAPH, TIMING } from '@/lib/system'

/**
 * Rings and axis — the system diagram the nodes sit on.
 *
 * One SVG rather than positioned divs with borders. The stroke is *dotted*,
 * and `stroke-dasharray` reproduces the dot pitch exactly where a CSS
 * `border: 1px dotted` renders differently in every engine and cannot be tuned.
 * The viewBox means none of this is recalculated per breakpoint, and
 * `non-scaling-stroke` holds the hairline at 1px whatever the container does.
 *
 * Only the inner circle rotates. Spinning the outer ellipse would visibly
 * wobble, so it settles by scale instead — which leaves it as the still frame
 * the inner one turns against.
 *
 * Everything is `aria-hidden` and `pointer-events-none`: it is decoration, and
 * it must never intercept a hover meant for a node.
 *
 * The from/to states live in globals.css beside the rest of the graph's layout;
 * only durations and delays are inline, so `TIMING` stays the one place those
 * numbers live.
 */

/**
 * Round dots on a 7-unit pitch, echoing the hero dot grid. Heavier than the
 * hairline they started as: at 1px on a white ground the orbits barely
 * registered, and they are the structure the whole field hangs off.
 */
const DOTS = {
  strokeDasharray: '1.6 6.4',
  strokeLinecap: 'round',
  strokeWidth: 1.6,
} as const

const RING_TIMING = {
  transitionDuration: `${TIMING.RING_FADE}ms, ${TIMING.RING_SETTLE}ms`,
  transitionDelay: `${TIMING.RING_DELAY}ms`,
  transitionTimingFunction: 'linear, var(--ease-out)',
}

export function GraphField() {
  return (
    <svg
      aria-hidden
      className="system-field"
      viewBox={`0 0 ${GRAPH.VIEW_W} ${GRAPH.VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
      fill="none"
    >
      {/* A soft red bloom behind the centre, so the rings sit in light rather
          than on flat black. Painted here, inside the same viewBox, so it
          tracks the rings at every size. */}
      <defs>
        <radialGradient id="system-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff0707" stopOpacity="0.05" />
          <stop offset="55%" stopColor="#ff0707" stopOpacity="0.016" />
          <stop offset="100%" stopColor="#ff0707" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        data-anim
        className="system-glow"
        cx={GRAPH.CX}
        cy={GRAPH.CY}
        rx={GRAPH.RING_OUTER.rx * 1.35}
        ry={GRAPH.RING_OUTER.ry * 1.2}
        fill="url(#system-core-glow)"
        style={{
          transitionDuration: `${TIMING.RING_SETTLE}ms`,
          transitionDelay: `${TIMING.RING_DELAY}ms`,
          transitionTimingFunction: 'var(--ease-out)',
        }}
      />

      {/* Outer ring — a true ellipse, so it fades and settles by scale. */}
      <ellipse
        data-anim
        className="system-ring system-ring--outer"
        cx={GRAPH.CX}
        cy={GRAPH.CY}
        rx={GRAPH.RING_OUTER.rx}
        ry={GRAPH.RING_OUTER.ry}
        stroke="var(--system-ring)"
        vectorEffect="non-scaling-stroke"
        {...DOTS}
        style={RING_TIMING}
      />

      {/* Inner ring. It rotates in while the outer ellipse settles by scale,
          so the two arrive by different means rather than in lockstep. */}
      <circle
        data-anim
        className="system-ring system-ring--mid"
        cx={GRAPH.CX}
        cy={GRAPH.CY}
        r={GRAPH.RING_MID}
        stroke="var(--system-ring)"
        vectorEffect="non-scaling-stroke"
        {...DOTS}
        style={RING_TIMING}
      />

      {/* The Brand→Product axis. Draws outward from the centre to both poles —
          the one gesture that states "these two ends are connected", and a
          single animated property to do it. Scaled from the centre rather than
          drawn with stroke-dashoffset, which would fight the dot pattern. */}
      <g
        data-anim
        className="system-axis"
        style={{
          transitionDuration: `${TIMING.AXIS_IN}ms, ${TIMING.AXIS_IN}ms`,
          transitionDelay: `${TIMING.AXIS_IN_DELAY}ms`,
          transitionTimingFunction: 'linear, var(--ease-out)',
        }}
      >
        <line
          x1={GRAPH.AXIS.x1}
          y1={GRAPH.CY}
          x2={GRAPH.AXIS.x2}
          y2={GRAPH.CY}
          stroke="var(--system-ring)"
          vectorEffect="non-scaling-stroke"
          {...DOTS}
        />
      </g>

      {/* Axis end caps, landing as the draw completes. */}
      {[GRAPH.AXIS.x1, GRAPH.AXIS.x2].map((x) => (
        <circle
          key={x}
          data-anim
          className="system-axis-cap"
          cx={x}
          cy={GRAPH.CY}
          r={GRAPH.AXIS.capR}
          fill="var(--neuvo-red)"
          style={{
            transitionDuration: `${TIMING.AXIS_CAPS}ms`,
            transitionDelay: `${TIMING.AXIS_CAPS_DELAY}ms`,
            transitionTimingFunction: 'var(--ease-out)',
          }}
        />
      ))}
    </svg>
  )
}

export default GraphField
