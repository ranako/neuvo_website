'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import Image from 'next/image'
import { RollLabel } from '@/components/events/RollLabel'
import { FEATURED_EVENT } from '@/lib/events'

/**
 * Community CTAs — Figma `0:246`.
 *
 * These belong to this section, not to a band of their own. Figma agrees: the
 * dark panel (`0:141`) runs to y8643 and this group sits at y8540, inside it.
 * The reference screenshot shows them on white only because the section had
 * not been built.
 *
 * Figma values: a 357x92 black pill at radius 44 with 24px medium white text,
 * an 8px gap, then a black round button at radius 46 holding the Discord mark
 * at 42x32. They read as one CTA group because the gap is tight and both
 * share the same surface.
 *
 * The Discord glyph is Figma's exported vector (`0:250`) — lucide dropped its
 * brand icons, so there is nothing in the project's icon set to reuse.
 *
 * Both controls roll their contents on hover on top of the section's invert
 * wipe — see `RollLabel`. The mark rolls exactly as the label does, which is
 * what keeps the pair reading as one control.
 */
export function CommunityCta() {
  return (
    <div data-ev="cta" className="ev-cta">
      <SiteElement component={"a"} cmsId="40793d05ce59" cmsSource="components/events/CommunityCta.tsx"
        className="ev-cta-primary ev-wipe font-grotesk font-medium"
        href={FEATURED_EVENT.joinUrl}
      >
        <RollLabel><SiteText id="3bef233e1088" value={"Join Our Community"} source="components/events/CommunityCta.tsx"/></RollLabel>
      </SiteElement>

      <SiteElement component={"a"} cmsId="ceb9f7487baf" cmsSource="components/events/CommunityCta.tsx"
        className="ev-cta-discord ev-wipe"
        href={FEATURED_EVENT.joinUrl}
        aria-label="Join the Neuvo community on Discord"
      >
        <RollLabel>
          <SiteElement component={Image} cmsId="63b20c7c6c41" cmsSource="components/events/CommunityCta.tsx"
            src="/images/events/discord.svg"
            alt=""
            width={42}
            height={32}
            className="ev-cta-discord-mark"
          />
        </RollLabel>
      </SiteElement>
    </div>
  )
}

export default CommunityCta
