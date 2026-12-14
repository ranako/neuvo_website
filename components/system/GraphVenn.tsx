'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { GRAPH, MASTERY, VENN, VENN_SHAPE, lensPath, silhouette } from '@/lib/system'

/**
 * The morphing silhouette at the heart of the graph entrance.
 *
 * The reference (`refrence.mp4`, analysed in
 * `animation_reference_pack/GRAPH_ANIMATION_ANALYSIS.md`) never translates two
 * circles apart. It holds two overlapping circles for 1.7s, merges them into
 * one uniform peanut, stretches that into a teardrop barbell and collapses it
 * onto the axis. Throughout, it is a single connected form whose radius,
 * separation and waist thickness move on three different curves.
 *
 * So the geometry is generated per frame by `silhouette()` rather than morphed
 * between fixed paths — see the note there for why that beats MorphSVG here.
 * Two halves, meeting at the centre line, whose union is the silhouette.
 *
 * The lens is its own path rather than a blend mode, so it can fade out on the
 * merge without touching the halves. Everything is driven by the timeline in
 * `useSystemEntry`; nothing here transitions in CSS. The labels are
 * `aria-hidden` — the real semantics are the labelled lists in `SystemGraph`.
 */
export function GraphVenn() {
  return (
    <svg
      aria-hidden
      className="system-venn"
      viewBox={`0 0 ${GRAPH.VIEW_W} ${GRAPH.VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="system-venn-blobs" data-venn-blobs>
        <path
          data-venn-left
          className="system-venn-shape"
          d={silhouette(-1, VENN_SHAPE)}
          fill={VENN.fill}
        />
        <path
          data-venn-right
          className="system-venn-shape"
          d={silhouette(1, VENN_SHAPE)}
          fill={VENN.fill}
        />
        <path
          data-venn-lens
          className="system-venn-shape"
          d={lensPath(VENN_SHAPE)}
          fill={VENN.lensFill}
        />
      </g>

      {/*
        Brand and Product sit in the crescents, Mastery Area in the lens.

        This is the FIRST of the two Mastery Area labels: it lives inside the
        shape, in white, and is gone by the time the barbell forms. The second
        one — dark, above the axis — is `MasteryLabel`, and it fades in later
        during the bulb shrink. They are deliberately separate elements and are
        never on screen together.
      */}
      <g className="system-venn-labels" data-venn-labels>
        <text data-venn-pole x={VENN.labelBrandX} y={GRAPH.CY} className="system-venn-label">
          <SiteText svg id="910ba34f353b" value={"Brand"} source="components/system/GraphVenn.tsx"/></text>
        <text data-venn-pole x={VENN.labelProductX} y={GRAPH.CY} className="system-venn-label">
          <SiteText svg id="8304883e2e4f" value={"Product"} source="components/system/GraphVenn.tsx"/></text>
        <g data-venn-mastery>
          <text x={GRAPH.CX} y={GRAPH.CY - 14} className="system-venn-label">
            <SiteText svg id="a8db715c1539" value={MASTERY.line1} source="components/system/GraphVenn.tsx"/>
          </text>
          <text x={GRAPH.CX} y={GRAPH.CY + 14} className="system-venn-label">
            <SiteText svg id="c79e628b5a31" value={MASTERY.line2} source="components/system/GraphVenn.tsx"/>
          </text>
        </g>
      </g>
    </svg>
  )
}

export default GraphVenn
