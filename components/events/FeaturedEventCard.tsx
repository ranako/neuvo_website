'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { EventQrPanel } from '@/components/events/EventQrPanel'
import { FEATURED_EVENT as E } from '@/lib/events'
import { cn } from '@/lib/utils'

/**
 * The featured event card — Figma `0:191`.
 *
 * Two things about the shape. The boundary is Figma's boolean `0:192`: a
 * rectangle with circles subtracted from its edges, nine down each side plus a
 * large one centred on the top and bottom. That is a CSS mask on
 * `.ev-card` — see globals.css, where the geometry is documented against the
 * measured ellipse positions.
 *
 * And the notches are not decoration on top of the card: they are holes in it,
 * so the section behind shows through and the boundary reads as one physical
 * shape however the card resizes.
 *
 * Layout is Figma's `0:214`: a 667px content column and a 222px QR panel with
 * a 101px gap, the column itself splitting into a heading block and a details
 * row 60px below it.
 */

/** 52px @ 1280 — Figma `0:217`. */
const TITLE = 'text-[clamp(1.75rem,4.06vw,3.25rem)]'
/** Figma `0:218` sets 14px, below this site's body floor. 15px @ 1280. */
const BLURB = 'text-[clamp(0.875rem,1.17vw,0.9375rem)]'
/** 32px @ 1280 — Figma `0:222`. */
const VENUE = 'text-[clamp(1.25rem,2.5vw,2rem)]'
/** 20px @ 1280 — Figma `0:223`, `0:231`, `0:233`. */
const META = 'text-[clamp(0.9375rem,1.5625vw,1.25rem)]'
/** 15px @ 1280 — Figma `0:227`. */
const PILL = 'text-[clamp(0.8125rem,1.17vw,0.9375rem)]'

export function FeaturedEventCard() {
  return (
    <div data-ev="card" className="ev-card">
      <div className="ev-card-inner">
        {/* Content column — Figma `0:215`. */}
        <div className="ev-body">
          <div className="ev-headline">
            <h3
              data-ev="heading"
              className={cn('font-grotesk font-bold text-white', TITLE, 'leading-[1.1]')}
            >
              <SiteText id="8c78b846eb77" value={E.title} source="components/events/FeaturedEventCard.tsx"/>
            </h3>
            <p
              data-ev="blurb"
              className={cn('ev-blurb font-grotesk font-light', BLURB, 'leading-[1.55]')}
            >
              <SiteText id="5a7b39c11ab2" value={E.blurb} source="components/events/FeaturedEventCard.tsx"/>
            </p>
          </div>

          {/* Details row — Figma `0:219`, two columns 21px apart. */}
          <div className="ev-details">
            <div data-ev="meta" className="ev-meta">
              <div className="ev-meta-text">
                <p className={cn('font-grotesk font-semibold text-white', VENUE, 'leading-[1.2]')}>
                  <SiteText id="d258fca8d19a" value={E.venue} source="components/events/FeaturedEventCard.tsx"/>
                </p>
                <p className={cn('font-grotesk font-semibold text-white', META, 'leading-[1.2]')}>
                  <SiteText id="07af6b509f0c" value={E.date} source="components/events/FeaturedEventCard.tsx"/>
                </p>

                {/*
                  Figma `0:224` — a black pill with the arrow on its LEFT and
                  the label after it. The arrow is Figma's own exported vector
                  (`0:225`), not a substitute glyph.
                */}
                <p className="ev-time">
                  <SiteElement component={Image} cmsId="da9ea6e21b73" cmsSource="components/events/FeaturedEventCard.tsx"
                    src="/images/events/arrow-right.svg"
                    alt=""
                    width={33}
                    height={33}
                    className="ev-time-arrow"
                  />
                  <span className={cn('font-grotesk font-medium text-white', PILL)}>
                    <SiteText id="f449c96ecb73" value={E.time} source="components/events/FeaturedEventCard.tsx"/>
                  </span>
                </p>
              </div>

              {/*
                Figma `0:228` is a 26px "image 2" that exports transparent —
                an empty frame. It reads as the small action indicator beside
                the venue, so it uses the project's own icon set rather than
                shipping a blank PNG.
              */}
              <ExternalLink aria-hidden className="ev-meta-icon" strokeWidth={1.75} />
            </div>

            {/* Contact — Figma `0:229`. */}
            <div data-ev="contact" className="ev-contact">
              <p className={cn('font-grotesk font-medium text-white', META, 'leading-[1.3]')}>
                <SiteText id="92b157504fb1" value={E.phone} source="components/events/FeaturedEventCard.tsx"/>
              </p>
              <SiteElement component={"a"} cmsId="eecc9279737b" cmsSource="components/events/FeaturedEventCard.tsx"
                href={`mailto:${E.email}`}
                className={cn('ev-email font-grotesk font-normal', META, 'leading-[1.3]')}
              >
                <SiteText id="39f9e0f11a12" value={E.email} source="components/events/FeaturedEventCard.tsx"/>
              </SiteElement>
            </div>
          </div>

        </div>

        <EventQrPanel src={E.qrSrc} />
      </div>
    </div>
  )
}

export default FeaturedEventCard
