/**
 * Footer copy and links.
 *
 * Data rather than markup, matching `lib/events.ts` and `lib/reviews.ts`, so
 * the copy is editable in one place and the component stays layout only.
 *
 * DESTINATIONS ARE NAVOVERLAY'S. Every route here is the one the nav already
 * uses, so the two can never drift apart. Most of them are not built yet
 * (`/about`, `/events`, `/contact`, `/pricing`, `/blog`); that debt is the
 * nav's already and the footer deliberately does not invent a different answer
 * to it.
 */

export type FooterLink = {
  label: string
  href: string
  /** Set for the socials, which leave the site. */
  external?: boolean
}

export type FooterGroup = {
  /** Column heading. Structural labels, not claims. */
  heading: string
  links: readonly FooterLink[]
}

/**
 * The headline, in two parts because the design colours them differently —
 * the same two-span treatment the Recent Events title uses.
 */
export const FOOTER_HEADLINE = {
  lead: 'Let’s make something quiet',
  accent: 'but unforgettable',
} as const

/**
 * The address as drawn in the footer design.
 *
 * NOTE: this is NOT the address the Recent Events ticket uses, which is
 * `neuvocommunity@gmail.com`. Two different mailboxes appear in the design and
 * only one of them can be right; this follows the footer as drawn.
 */
export const FOOTER_EMAIL = 'neuvohaus@gmail.com'

/**
 * The oversized wordmark that closes the page, clipped by the footer's bottom
 * edge. Decorative — the real logo is at the top of the card.
 */
export const FOOTER_WORDMARK = 'NEUVO'

/**
 * Two link columns plus the socials.
 *
 * `Work’s` and `Event’s` keep their apostrophes: the same strings appear in
 * the nav and on the Showreel pill, so they are the house voice rather than
 * slips. The design's "Instagarm" and "Tiwtter" ARE slips and are spelled
 * correctly here — the nav already spells them properly, and a misspelt social
 * link is a real-world error rather than a style.
 *
 * The headings are new: the reference layout groups its columns under labels
 * and these are the plainest ones that describe what is actually in each.
 *
 * YOUTUBE IS ABSENT. The design lists it, but no YouTube URL exists anywhere
 * in this project and inventing an external identity is not a thing to guess
 * at. Add it to `FOOTER_SOCIALS` when there is a real account to point at.
 */
export const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    heading: 'Menu',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Our Story', href: '/our-story' },
      { label: 'Work’s', href: '/work' },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    heading: 'More',
    links: [
      // The one destination NavOverlay does not define. `/blog` follows the
      // same label-to-slug rule as every other entry.
      { label: 'Blog', href: '/blog' },
      { label: 'Event’s', href: '/events' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]

/** Rendered as icons rather than labels, so the names are the accessible ones. */
export const FOOTER_SOCIALS: readonly FooterLink[] = [
  { label: 'Instagram', href: 'https://instagram.com', external: true },
  { label: 'Linked In', href: 'https://linkedin.com', external: true },
  { label: 'Twitter', href: 'https://twitter.com', external: true },
]

/**
 * The bottom rule. The design writes "@2025", which is a stand-in for the
 * copyright glyph rather than an at-sign.
 */
export const FOOTER_META = {
  copyright: '© 2025 NEUVO. All Rights Reserved',
  location: 'India / Remote',
  legal: [
    { label: 'Term’s And Condition', href: '/terms' },
    { label: 'Privacy', href: '/privacy' },
  ] as readonly FooterLink[],
} as const
