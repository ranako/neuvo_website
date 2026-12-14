'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { AXIS_LABELS, TIMING } from '@/lib/system'
import { cn } from '@/lib/utils'

/**
 * The two poles — Figma `0:315` "Brand" and `0:316` "Product", sitting just
 * above the axis they name, at its far ends.
 *
 * They ride outward from near the centre to the edges as the field opens. On
 * our black ground Brand is white and Product is red, which is Figma's
 * black/red split translated to the dark section.
 *
 * `aria-hidden`, because the same two names are already carried semantically by
 * the labelled lists in `SystemGraph` — announcing them twice would be noise.
 * Below 1024px these are hidden entirely and those lists' own visible headings
 * take over; see `.system-axis-label` in globals.css.
 */

/** 32px @ 1440 — Figma 0:315/0:316. */
const LABEL_SIZE = 'text-[clamp(1.125rem,2.22cqw,2rem)]'

export function GraphAxisLabels() {
  return (
    <>
      {AXIS_LABELS.map((label) => (
        <p
          key={label.id}
          data-anim
          aria-hidden
          data-axis-side={label.side}
          className={cn(
            'system-axis-label whitespace-nowrap font-grotesk font-medium',
            label.side === 'product'
              ? 'text-[var(--neuvo-red)]'
              : 'text-[var(--neuvo-ink)]',
            // Both after every text-* class — tailwind-merge reads an arbitrary
            // text-[...] as a font-size and drops any leading-* before it.
            LABEL_SIZE,
            'leading-none'
          )}
          style={
            {
              '--lx': `${label.x}%`,
              '--ly': `${label.y}%`,
              transitionDuration: `${TIMING.LABEL}ms`,
              transitionDelay: `${TIMING.LABEL_DELAY}ms`,
              transitionTimingFunction: 'var(--ease-out)',
            } as React.CSSProperties
          }
        >
          <SiteText id="8e3ef11e41f4" value={label.label} source="components/system/GraphAxisLabels.tsx"/>
        </p>
      ))}
    </>
  )
}

export default GraphAxisLabels
