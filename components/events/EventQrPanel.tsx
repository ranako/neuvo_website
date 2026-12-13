'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


/**
 * The QR panel — Figma `0:234`.
 *
 * Figma values, kept: 222px wide, `px-19 py-17`, radius 21, a
 * `linear-gradient(143.5deg, rgba(93,93,93,0.2), rgba(195,195,195,0.2))`
 * surface, an inner block with a DASHED WHITE border, a square QR area, and a
 * full-width white pill reading "Scan this QR" tucked into the bottom corners.
 *
 * NO QR IMAGE. Figma's `image 1` (0:236) exports as a fully transparent
 * 250x250 PNG — the node is an empty frame, so there is nothing to place. The
 * brief is explicit that a missing QR should be an obvious placeholder rather
 * than an invented code, so this renders a labelled placeholder: generating a
 * scannable code would mean choosing a destination nobody has specified.
 *
 * Drop the real file at `public/images/events/event-qr.png` and set
 * `FEATURED_EVENT.qrSrc` — the placeholder branch disappears, the code fills
 * the slot the brackets already mark out, and nothing else changes.
 */
export function EventQrPanel({ src }: { src?: string }) {
  return (
    <div data-ev="qr" className="ev-qr">
      {/* Figma's dashed white border sits on the inner block, not the panel. */}
      <div className="ev-qr-inner">
        {/*
          The slot the code goes in. Four corner brackets around a square
          well — a scanner frame, so the space reads as reserved for a QR
          rather than as an empty box. The brackets are background gradients
          on one element, not eight divs, so they stay crisp at any size.
        */}
        <div className="ev-qr-code">
          <span aria-hidden className="ev-qr-frame" />
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <SiteElement component={"img"} cmsId="ea12c14184f9" cmsSource="components/events/EventQrPanel.tsx" src={src} alt="QR code to join the Neuvo community" />
          ) : (
            <span className="ev-qr-todo font-grotesk">
              {/* Visible on purpose: this is a hole in the design, not a
                  finished state. */}
              <SiteText id="1150c6f07629" value={"TODO"} source="components/events/EventQrPanel.tsx"/><em><SiteText id="f827cdadf6e0" value={"QR asset pending"} source="components/events/EventQrPanel.tsx"/></em>
            </span>
          )}
        </div>

        {/* Figma `0:237` — a white pill filling the panel's bottom edge. */}
        <p className="ev-qr-caption font-grotesk"><SiteText id="2be29cc853eb" value={"Scan this QR"} source="components/events/EventQrPanel.tsx"/></p>
      </div>
    </div>
  )
}

export default EventQrPanel
