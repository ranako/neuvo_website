'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useState } from 'react'
import { FooterNightBackground } from '@/components/why-us/FooterNightBackground'
import './footer-night.css'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'motion/react'
import { Instagram, Linkedin, Twitter } from 'lucide-react'
import {
  FOOTER_EMAIL,
  FOOTER_GROUPS,
  FOOTER_HEADLINE,
  FOOTER_META,
  FOOTER_SOCIALS,
  type FooterLink,
} from '@/lib/footer'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * The site footer.
 *
 * A single card on a white ground, closed by an oversized wordmark that the
 * footer's bottom edge clips. Inside the card: the brand mark, the headline,
 * the address and the socials on the left; two link columns under headings on
 * the right; a hairline; then the legal rule.
 *
 * The dark band directly above it is Recent Events, which plays the part the
 * reference layout gives to a closing CTA. Nothing about that section is
 * touched here — the footer simply follows it.
 *
 * Sizes are proportions read off the reference and expressed the way this
 * project expresses type: a vw clamp calibrated to a 1280 viewport. The Figma
 * MCP is still de-authenticated, so they are honest approximations.
 */

/** ~34px @ 1280. Far smaller than the standalone version — it shares the card
 *  with a logo above it and an address below, and at 62px it owned the band. */
const HEADLINE_SIZE = 'text-[clamp(1.5rem,2.65vw,2.125rem)]'
/** ~15px @ 1280, for links and the address. */
const BODY_SIZE = 'text-[clamp(0.8125rem,1.17vw,0.9375rem)]'
/** ~15px @ 1280, bold. The column headings sit at body size and lead by weight. */
const HEADING_SIZE = 'text-[clamp(0.8125rem,1.17vw,0.9375rem)]'

/*
 * Explicit rgba, and deliberately not the `/72` opacity modifier.
 *
 * The theme maps `neuvo.ink` to a bare `var(--neuvo-ink)`, and Tailwind cannot
 * fold an alpha into that — the utility is dropped and the element silently
 * inherits instead. Measured: links rendered `rgb(2, 8, 23)`, the shadcn
 * `--foreground` fallback, rather than any shade of ink.
 *
 * HOVER GOES RED, which is the nav's own language: its menu links rest dimmed
 * and hover to the brand red.
 *
 * `--neuvo-red-aa` rather than `--neuvo-red`: pure red on white is ~4.0:1 and
 * under AA at this size. That token exists for exactly this — the System pills
 * use it for the same reason — and it measures 5.5:1.
 */
const LINK_TONE =
  'text-[rgba(12,12,12,0.66)] hover:text-[var(--neuvo-red-aa)] focus-visible:text-[var(--neuvo-red-aa)]'

/*
 * A usable tap target below `sm`, and nothing at all above it. Measured at 390
 * these links were 15-21px tall — a line box with no padding — where 44px is
 * the floor. `ReviewControls` already does this for its 9px dots.
 */
const TAP = 'flex min-h-11 items-center sm:block sm:min-h-0'

const SOCIAL_ICONS = { Instagram, 'Linked In': Linkedin, Twitter } as const

function FooterAnchor({
  link,
  className,
}: {
  link: FooterLink
  className?: string
}) {
  const classes = cn('footer-link', LINK_TONE, className)

  // Socials leave the site; everything else is an internal route and gets the
  // router. Same split the nav makes.
  return link.external ? (
    <SiteElement component={"a"} cmsId="ff531b925c21" cmsSource="components/layout/Footer.tsx" href={link.href} target="_blank" rel="noopener noreferrer" className={classes}>
      <SiteText id="d10306de687e" value={link.label} source="components/layout/Footer.tsx"/>
    </SiteElement>
  ) : (
    <SiteElement component={Link} cmsId="dcd117d72905" cmsSource="components/layout/Footer.tsx" href={link.href} className={classes}>
      <SiteText id="9a825b990aa5" value={link.label} source="components/layout/Footer.tsx"/>
    </SiteElement>
  )
}

export function Footer() {
  const reducedMotion = useReducedMotion()
  const { ref, isVisible } = useIntersectionObserver<HTMLElement>({
    threshold: 0.1,
  })

  /*
   * Latched, not read live. `useIntersectionObserver` keeps writing
   * `isVisible`, so scrolling the footer away and back would replay the
   * entrance every time. Once seen, revealed — the same latch ClientReviews
   * and Recent Events keep for the same reason.
   */
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    if (isVisible) setRevealed(true)
  }, [isVisible])

  /*
   * The reveal needs the footer's own height as a length, and CSS has no way
   * to ask for it. One ResizeObserver, no scroll listener: the value only
   * changes when the footer itself reflows, and the reveal is pure CSS from
   * there.
   *
   * Written to the PARENT, which is the `.footer-reveal` wrapper that consumes
   * it. No feedback loop — the wrapper's padding cannot change the height of
   * the box being measured — and no layout shift either, because the wrapper's
   * margin and padding sum to the same total at 0 as they do at H.
   */
  useEffect(() => {
    const el = ref.current
    const host = el?.parentElement
    if (!el || !host) return

    const write = () => {
      // Ceil, not round: half a pixel short leaves a hairline of ground
      // showing along the top of the footer while it is held.
      host.style.setProperty('--footer-h', `${Math.ceil(el.getBoundingClientRect().height)}px`)
    }

    write()
    const observer = new ResizeObserver(write)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  /* The same rise ClientReviews uses, at the same duration and curve. */
  const rise = (delay: number) =>
    reducedMotion
      ? {
          initial: { opacity: 0 },
          animate: { opacity: revealed ? 1 : 0 },
          transition: { duration: 0.3 },
        }
      : {
          initial: { opacity: 0, y: 24 },
          animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
          transition: { duration: 0.7, ease: EASE_OUT, delay },
        }

  return (
    <footer
      ref={ref}
      id="footer"
      aria-labelledby="footer-heading"
      className={cn(
        'relative footer-night-host',
        /*
          A FLOATING CARD, rounded on all four corners, which is what the
          reference asks for and what the reveal needs — the top corners are
          the first thing Recent Events uncovers.

          `mx-[2.4vw] px-[3.32vw]` in place of the old `px-[5.72vw]`: the two
          sum to the same 5.72vw, so the inner card, the copy and the columns
          land on exactly the pixels they did before. The inset is carved out
          of the padding rather than added to it.

          No `w-full` — with horizontal margins that overflows the wrapper and
          buys a horizontal scrollbar.
        */
        'mx-[2.4vw] rounded-[var(--neuvo-shell-radius)] px-[3.32vw]',
        // `overflow-hidden` is what clips the wordmark — now against the
        // card's rounded foot rather than a straight page edge.
        'overflow-hidden',
        'pt-[clamp(3rem,6vw,5.5rem)]'
      )}
    >
      <FooterNightBackground />
      {/*
        The card. White on white, so a hairline is the only thing separating
        it from the page — the reference does the same, and a heavier border or
        a real shadow would turn a quiet panel into a component.
      */}
      <motion.div
        className={cn(
          'rounded-[clamp(1rem,1.8vw,1.75rem)] border border-[rgba(12,12,12,0.09)]',
          'shadow-[0_1px_2px_rgba(12,12,12,0.03)]',
          'px-[clamp(1.5rem,3.4vw,3rem)] py-[clamp(2rem,3.6vw,3.25rem)]'
        )}
        {...rise(0)}
      >
        {/*
          A two-track grid, not `justify-between`.

          `between` pinned the columns to the card's right edge and left a 537px
          void in the middle — 44% of the card, where the reference's equivalent
          gap is about 23%. Giving the nav its own track and letting its columns
          spread inside it fills the right half instead of stranding it.
        */}
        <div
          className={cn(
            'flex flex-col gap-[clamp(2.5rem,5vw,4.5rem)]',
            'md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-start',
            'md:gap-x-[clamp(2rem,5vw,5rem)]'
          )}
        >
          {/* Brand block: mark, headline, address, socials. */}
          <div>
            {/* `TAP` rather than `inline-block`: measured 95x28 at 390, and the
                logo is a link like any other. Above `sm` it is inline again. */}
            <SiteElement component={Link} cmsId="2e7c20c197e9" cmsSource="components/layout/Footer.tsx"
              href="/"
              aria-label="Neuvo — home"
              className={cn('w-fit', TAP, 'sm:inline-block')}
            >
              {/*
                BOTH dimensions in CSS, not `w-auto`.

                `next/image` warns when exactly one of the rendered dimensions
                differs from its prop. With `w-auto` the width reads back as the
                prop until the SVG has laid out, so the check sees a modified
                height against an unmodified width and logs. Hero pins both for
                the same reason.

                The width clamp is the height clamp scaled by the asset's own
                ratio (139.862 / 41.0308 = 3.40866). Scaling all three terms
                keeps the aspect exact at every viewport, because clamp is
                linear in between its bounds.
              */}
              <SiteElement component={Image} cmsId="6f0a6d94b48a" cmsSource="components/layout/Footer.tsx"
                src="/images/hero/neuvo-logo.svg"
                alt="Neuvo"
                width={140}
                height={41}
                className={cn(
                  'h-[clamp(1.75rem,2.6vw,2.125rem)]',
                  'w-[clamp(5.9652rem,8.8625vw,7.2434rem)]'
                )}
              />
            </SiteElement>

            <h2
              id="footer-heading"
              className={cn(
                'font-grotesk mt-[clamp(1.25rem,2.2vw,1.75rem)] font-bold text-neuvo-ink',
                HEADLINE_SIZE,
                'leading-[1.18] tracking-[-0.015em]'
              )}
            >
              <SiteText id="7aa7a2c03f00" value={FOOTER_HEADLINE.lead} source="components/layout/Footer.tsx"/><SiteText id="d47745414d27" value={' '} source="components/layout/Footer.tsx"/>
              {/* The colour break is the design's. At this size it no longer
                  needs its own line — the phrase fits the measure. */}
              <span className="text-neuvo-red"><SiteText id="5f6654023c07" value={FOOTER_HEADLINE.accent} source="components/layout/Footer.tsx"/></span>
            </h2>

            <SiteElement component={"a"} cmsId="3224b0368490" cmsSource="components/layout/Footer.tsx"
              href={`mailto:${FOOTER_EMAIL}`}
              className={cn(
                'footer-link font-grotesk mt-[clamp(1rem,1.8vw,1.5rem)] w-fit',
                LINK_TONE,
                TAP,
                BODY_SIZE
              )}
            >
              <SiteText id="f922931878dd" value={FOOTER_EMAIL} source="components/layout/Footer.tsx"/>
            </SiteElement>

            {/*
              Icons rather than labels, as the reference has them. lucide still
              ships these three — the note in CommunityCta about lucide dropping
              brand icons is true of Discord specifically, not of these.

              The link carries the accessible name because the glyph cannot.
            */}
            <ul className="mt-[clamp(1.25rem,2.2vw,1.75rem)] flex items-center gap-[clamp(0.75rem,1.4vw,1.125rem)]">
              {FOOTER_SOCIALS.map((social) => {
                const Icon = SOCIAL_ICONS[social.label as keyof typeof SOCIAL_ICONS]
                return (
                  <li key={social.label}>
                    <SiteElement cmsInstance={social.label} component={"a"} cmsId="31e804f24017" cmsSource="components/layout/Footer.tsx"
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={cn(
                        'footer-link grid size-11 place-items-center sm:size-9',
                        LINK_TONE
                      )}
                    >
                      <Icon aria-hidden size={18} strokeWidth={1.75} />
                    </SiteElement>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Link columns, each under a heading. */}
          <nav
            aria-label="Footer"
            className={cn(
              // The columns spread across the nav's own track rather than
              // bunching at one end of it.
              'grid grid-cols-2 gap-y-[clamp(2rem,3vw,2.5rem)]',
              'gap-x-[clamp(2rem,5vw,5rem)] lg:justify-between lg:gap-x-0',
              'lg:grid-cols-[1fr_1fr]'
            )}
          >
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading}>
                <h3
                  className={cn(
                    'font-grotesk font-semibold text-neuvo-ink',
                    HEADING_SIZE
                  )}
                >
                  <SiteText id="30ce67fb0070" value={group.heading} source="components/layout/Footer.tsx"/>
                </h3>
                <ul
                  className={cn(
                    'font-grotesk mt-[clamp(0.75rem,1.4vw,1.125rem)] flex flex-col',
                    'gap-0 sm:gap-[clamp(0.625rem,1.2vw,0.875rem)]',
                    BODY_SIZE
                  )}
                >
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor link={link} className={TAP} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* The hairline, then the legal rule beneath it. */}
        <div
          className={cn(
            'font-grotesk mt-[clamp(2rem,3.6vw,3.25rem)] border-t border-[rgba(12,12,12,0.09)]',
            'pt-[clamp(1.25rem,2.2vw,1.75rem)]',
            'flex flex-col gap-[clamp(0.5rem,1.2vw,0.875rem)]',
            'text-[rgba(12,12,12,0.66)]',
            BODY_SIZE,
            'md:flex-row md:items-center md:justify-between'
          )}
        >
          <p><SiteText id="b6aba2e38c2d" value={FOOTER_META.copyright} source="components/layout/Footer.tsx"/></p>
          {/* `flex-wrap` because at 390 the three items measure 284px against a
              280px track and would otherwise overhang by 4px. */}
          <div className="flex flex-wrap items-center gap-x-[clamp(1rem,2.4vw,2rem)]">
            <span className={cn(TAP, 'sm:inline')}><SiteText id="9dd1f95a9477" value={FOOTER_META.location} source="components/layout/Footer.tsx"/></span>
            {FOOTER_META.legal.map((link) => (
              // Underlined, as the reference has them: these are the only links
              // in the rule and without it they read as more grey text.
              <FooterAnchor
                key={link.label}
                link={link}
                className={cn('underline underline-offset-4', TAP, 'sm:inline')}
              />
            ))}
          </div>
        </div>
      </motion.div>

    </footer>
  )
}

export default Footer
