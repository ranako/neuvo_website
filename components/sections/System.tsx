'use client'

import { SystemBackground } from '@/components/system/SystemBackground'
import { SystemGraph } from '@/components/system/SystemGraph'
import { cn } from '@/lib/utils'

/**
 * Homepage — Our System. Figma `Home Page` (0:81), band y4538–~5900:
 *  - badge      `Frame 24`   0:305 / 0:307 — "02 Our System"
 *  - heading    `Frame 21`   0:308 / 0:309 — 78px, "Product and Brand" in red
 *  - paragraph  `0:384`                    — 24px Light
 *  - graph      `Frame 241`  0:310
 *
 * Content and wording are Figma's, unchanged. Two things deliberately are not:
 *
 *  - The paragraph is 18px, not Figma's 24px. In the right-hand column 24px
 *    ran to six lines and towered over the heading beside it.
 *  - The paragraph sits in a right-hand column beside the heading rather than
 *    full width beneath it. Figma stacks them, which cost ~300px of vertical
 *    space the section did not need.
 *
 * Sizes are vw-based clamps calibrated to hit the Figma values at 1440 and then
 * scale; the file has no tablet or mobile frames.
 */

/** 78px @ 1440 — the Figma heading, and the same ramp as the Works H2. */
const HEADING_SIZE = 'text-[clamp(2rem,5.42vw,4.875rem)]'
/** 20px @ 1440 — matched to the Works badge for cross-section rhythm. */
const BADGE_SIZE = 'text-[clamp(0.8125rem,1.39vw,1.25rem)]'
/**
 * 18px @ 1440. Figma sets 24px across a full-width 963px measure; in the
 * right-hand column that would be a 6-line block taller than the heading
 * beside it, so it steps down a size and keeps the row compact.
 */
const BODY_SIZE = 'text-[clamp(0.9375rem,1.25vw,1.125rem)]'

export function System() {
  return (
    <section
      id="system"
      aria-labelledby="system-heading"
      className={cn(
        // Rides up over the pinned Works: a higher layer, plus a negative
        // margin into the tail of Works' track. Works holds still behind it
        // for the WHOLE climb, so the two move at different rates. Desktop
        // only — see the track in app/page.tsx.
        //
        // `min-h` is load-bearing, not cosmetic: the section has to be at
        // least as tall as the overlap or it never finishes covering Works. At
        // 1024 the content is 855px against a 900px viewport, which used to
        // leave a strip of Works showing at the bottom.
        'relative z-20 w-full overflow-hidden bg-[var(--neuvo-paper)]',
        'lg:-mt-[100svh] lg:min-h-[100svh]',
        // Trimmed hard from the first pass, which opened with 160px and closed
        // with 182px on top of a 128px gap before the graph. The top padding
        // stays generous because Works above ends on a hard dark edge with no
        // fade, and the badge should not sit tight against it.
        'pt-[clamp(3.5rem,7vw,6.25rem)] pb-[clamp(3.5rem,6.5vw,5.5rem)]'
      )}
    >
      <SystemBackground />

      {/* Header. Padded to the site's text column; the field below deliberately
          runs wider. */}
      <div className="relative z-10 px-[5.72vw]">
        {/* Badge (0:305 / 0:307) */}
        <p
          className={cn(
            'font-grotesk inline-flex w-fit items-center rounded-[37px]',
            'border border-[#ff2121] bg-[rgba(255,7,7,0.04)] px-[12px] py-[8px]',
            // Figma sets #ff0101 at regular weight, which is ~4.0:1 on white
            // and under AA at 20px. Medium closes the gap without moving off
            // the Figma colour.
            'font-medium text-[#ff0101]',
            BADGE_SIZE
          )}
        >
          02 Our System
        </p>

        {/*
          Heading left, paragraph right — the approved composition. Below `lg`
          they stack, because a 50% column at tablet width is too narrow a
          measure for 20px text.
        */}
        <div className="mt-[clamp(1.25rem,2.2vw,2rem)] flex flex-col gap-[clamp(1rem,1.8vw,1.5rem)] lg:flex-row lg:items-end lg:gap-[clamp(1.5rem,3vw,3rem)]">
          {/* Heading (0:309). The line break after "of" is Figma's. */}
          <h2
            id="system-heading"
            className={cn(
              // 64% of the row, not half: "At the Intersection of" needs ~820px
              // at 78px in Archivo, and an even split wrapped it onto a third
              // line.
              'font-grotesk font-bold text-[#1a1a1a] lg:shrink-0 lg:basis-[64%]',
              HEADING_SIZE,
              'leading-[1.1]'
            )}
          >
            At the Intersection of
            <br />
            <span className="text-[var(--neuvo-red)]">Product and Brand</span>
          </h2>

          {/* Paragraph (0:384) */}
          <p
            className={cn(
              'font-grotesk font-light text-[#3f3f46] lg:flex-1 lg:pb-[0.55em]',
              BODY_SIZE,
              'leading-[1.5]'
            )}
          >
            With over 15 years of experience in the industry, our offerings have
            evolved into a set of services that complement each other and allow
            us to design, develop, implement, maintain, and extend a consistent
            experience across all touchpoints
          </p>
        </div>
      </div>

      {/*
        The field. Held to a narrower inset than the header so the graph reads
        as the section's main visual element rather than another text-column
        block — this is where the extra footprint comes from.
      */}
      <div className="relative z-10 mt-[clamp(2rem,4vw,3.5rem)] px-[1vw]">
        <SystemGraph />
      </div>
    </section>
  )
}

export default System
