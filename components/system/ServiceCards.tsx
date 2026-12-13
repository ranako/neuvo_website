'use client'
import { SiteElement } from '@/components/studio/SiteContent'


import Image from 'next/image'
import type { ServicePreview } from '@/lib/system'

/**
 * Hover preview for one core service — the fanned pair of cards that rises out
 * of the pill's top edge.
 *
 * Geometry is MEASURED from the earlier screen recording and cross-checked
 * against the reference's computed styles: a 220x165 front card settling at
 * -4deg and a 180x135 back card at +8deg, both rising from a smaller, rotated,
 * offset start.
 *
 * These live as a SIBLING of the pill, not inside it. The pill is
 * `overflow: hidden` so the icon can slide out of its left edge on hover, and
 * anything nested inside it would be clipped away.
 *
 * Cards stay mounted so leaving the pointer animates them back out rather than
 * snapping to `display: none`, and they are `pointer-events: none` so they can
 * never steal the hover from the pill underneath and flicker.
 *
 * A node with no `preview` renders nothing — no empty card, no broken image.
 */

/** Anything carrying previews. */
type Props = { node: { preview?: ServicePreview; secondaryPreview?: ServicePreview } }

export function ServiceCards({ node }: Props) {
  if (!node.preview) return null

  return (
    <span className="system-cards" aria-hidden>
      {node.secondaryPreview ? (
        <span className="system-card system-card--back">
          <SiteElement component={Image} cmsId="dbcce9179a58" cmsSource="components/system/ServiceCards.tsx"
            src={node.secondaryPreview.src}
            alt={node.secondaryPreview.alt}
            fill
            sizes="180px"
            className="object-cover"
          />
        </span>
      ) : null}

      <span className="system-card system-card--front">
        <SiteElement component={Image} cmsId="7e26c55a6721" cmsSource="components/system/ServiceCards.tsx"
          src={node.preview.src}
          alt={node.preview.alt}
          fill
          sizes="220px"
          className="object-cover"
        />
      </span>
    </span>
  )
}

export default ServiceCards
