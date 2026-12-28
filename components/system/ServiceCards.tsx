'use client'

import Image from 'next/image'
import { SiteElement, useSiteAsset } from '@/components/studio/SiteContent'
import { ProjectHoverVideo } from '@/components/work/ProjectHoverVideo'
import { SERVICE_PREVIEW_SOURCE, servicePreviewImageIds, servicePreviewVideoId } from '@/lib/studio/service-previews'
import type { ServiceNode } from '@/lib/system'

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

type Props = { node: ServiceNode }

export function ServiceCards({ node }: Props) {
  const videoId = servicePreviewVideoId(node.id)
  const video = useSiteAsset(videoId, SERVICE_PREVIEW_SOURCE)
  if (!node.preview) return null

  return (
    <span className="system-cards" aria-hidden>
      {node.secondaryPreview ? (
        <span className="system-card system-card--back">
          <SiteElement component={Image} cmsId={servicePreviewImageIds.back} cmsSource={SERVICE_PREVIEW_SOURCE}
            src={node.secondaryPreview.src}
            alt={node.secondaryPreview.alt}
            fill
            sizes="180px"
            className="object-cover"
          />
        </span>
      ) : null}

      <span className="system-card system-card--front">
        <SiteElement component={Image} cmsId={servicePreviewImageIds.front} cmsSource={SERVICE_PREVIEW_SOURCE}
          src={node.preview.src}
          alt={node.preview.alt}
          fill
          sizes="220px"
          className="object-cover"
        />
        {video && <ProjectHoverVideo src={video} triggerSelector=".system-node" />}
      </span>
    </span>
  )
}

export default ServiceCards
