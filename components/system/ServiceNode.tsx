'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { memo } from 'react'
import Link from 'next/link'
import { SERVICE_PATHS } from '@/lib/service-paths'
import {
  ArrowRight,
  Fingerprint,
  Film,
  LayoutPanelTop,
  Monitor,
  Shapes,
  Smartphone,
} from 'lucide-react'
import { ServiceCards } from '@/components/system/ServiceCards'
import {
  delayFor,
  expandDelayFor,
  TIMING,
  type ServiceIcon,
  type ServiceNode as ServiceNodeData,
} from '@/lib/system'

/**
 * One node on the field.
 *
 * Position is published as two custom properties rather than as `left`/`top`,
 * because an inline `left` cannot be undone by a media query — and below
 * 1024px the field is abandoned for a stacked layout. The coordinates travel
 * with the node; the CSS decides whether to use them.
 *
 * Core pills are built for two separate animations that must not collide:
 *
 *  - the ENTRANCE, which starts the pill as an icon-sized chip and expands it
 *    horizontally into a full pill (the recording's final beat). The expansion
 *    animates a grid column from `0fr` to `1fr`, which clips the label cleanly
 *    without needing a hardcoded width per label.
 *
 *  - the HOVER, which slides the icon and the label left as one group so the
 *    icon clears the left edge, and reveals an arrow in the space that opens on
 *    the right. The shift is exactly the icon's own width, so it works for
 *    "Branding" and "Web Design / Development" alike — no per-label tuning.
 *
 * They live on different elements (`.pill-track` for hover, `.pill-reveal` for
 * the entrance) so neither overwrites the other's transform.
 */

const ICONS: Record<ServiceIcon, typeof Fingerprint> = {
  branding: Fingerprint,
  logo: Shapes,
  uiux: LayoutPanelTop,
  web: Monitor,
  app: Smartphone,
  motion: Film,
}

type Props = { node: ServiceNodeData }

function ServiceNodeComponent({ node }: Props) {
  const Icon = node.icon ? ICONS[node.icon] : null

  return (
    <li
      className="system-node"
      data-tier={node.tier}
      data-service={node.id}
      data-side={node.side}
      style={
        {
          '--nx': `${node.x}%`,
          '--ny': `${node.y}%`,
        } as React.CSSProperties
      }
    >
      <span
        data-anim
        className="system-node-reveal"
        style={{ transitionDelay: `${delayFor(node)}ms` }}
      >
        {/* Outside the pill: it is overflow-hidden so the icon can clear its
            left edge, which would clip the cards away. */}
        {node.tier === 'core' ? <ServiceCards node={node} /> : null}

        {node.tier === 'core' && SERVICE_PATHS[node.id] && <SiteElement component={Link} cmsId="b76891cad9fc" cmsSource="components/system/ServiceNode.tsx" className="system-branding-link" href={`/services/${SERVICE_PATHS[node.id]}`} aria-label={`Explore ${node.label}`} />}
        <span className="system-pill">
          {node.tier === 'core' ? (
            <>
              {/* The hover group: icon + label move left together. */}
              <span className="pill-track">
                {Icon ? (
                  <span className="pill-icon" aria-hidden>
                    <Icon strokeWidth={2} />
                  </span>
                ) : null}
                {/* The entrance expands this from 0fr to 1fr. */}
                <span
                  data-anim
                  className="pill-reveal"
                  style={{
                    transitionDelay: `${expandDelayFor(node)}ms`,
                    transitionDuration: `${TIMING.EXPAND}ms`,
                  }}
                >
                  <span className="pill-label"><SiteText id="c21ff836fbc6" value={node.label} source="components/system/ServiceNode.tsx"/></span>
                </span>
              </span>

              {/* Decorative: the label already names the service, and these are
                  not links, so the arrow carries no information of its own. */}
              <span className="pill-arrow" aria-hidden>
                <ArrowRight strokeWidth={2.25} />
              </span>
            </>
          ) : (
            <span className="pill-label"><SiteText id="bef9033da88f" value={node.label} source="components/system/ServiceNode.tsx"/></span>
          )}
        </span>
      </span>
    </li>
  )
}

/**
 * Memoised, and it genuinely never re-renders: hover is entirely CSS, so no
 * pointer state reaches React. The only prop is a module-level constant.
 */
export const ServiceNode = memo(ServiceNodeComponent)

export default ServiceNode
