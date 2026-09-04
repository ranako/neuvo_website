/**
 * Client Reviews — Figma `Home Page` (0:81), band y6141–7100.
 *
 * Nodes: badge `0:136`/`0:138`, heading `0:135`, the card field and testimonial
 * block `0:85` (quote `0:118`, mark `0:119`, name `0:120`, role `0:121`, arrows
 * `0:122`/`0:123`), pagination `0:132`–`0:134`.
 *
 * Content lives here and nowhere else. Every visible string, the photo, and the
 * card composition are derived from this array, so adding a ninth review or
 * replacing all eight is an edit to this file only — no component changes.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * NOT APPROVED FOR PRODUCTION.
 *
 * Every entry below carries `approved: false`. Reviews are public claims about
 * named people and their employers, so they need sign-off before launch.
 *
 * Review 01 is the copy in the Figma file, attribution included. It needs
 * checking before it goes live: the same testimonial, word for word, appears on
 * ramotion.com attributed to the same person and employer, with only the agency
 * name changed. If Neuvo does not hold that endorsement, publishing it would
 * attribute words to a real, identifiable person who did not say them about
 * Neuvo. Replace it or obtain written permission.
 *
 * Reviews 02–08 are placeholders. Their wording is filler chosen to exercise
 * the layout at realistic lengths — it makes no claim about any real client.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Review = {
  id: string
  /** Person quoted. */
  name: string
  /** Employer. Kept separate from `role` so either can be shown alone later. */
  company: string
  /** Job title. */
  designation: string
  /** The review itself. */
  quote: string
  /**
   * Portrait, under /public. Optional on purpose — a review with no photo
   * still participates in the carousel and its card falls back to a monogram
   * rather than a broken image. See `ReviewCard`.
   */
  image?: string
  /** Second portrait, used by the background cards when it exists. */
  secondaryImage?: string
  /**
   * Cleared only when the quote and attribution have sign-off. Nothing in the
   * UI reads this yet; it is the flag to grep for before launch.
   */
  approved: boolean
}

/**
 * PLACEHOLDER card imagery.
 *
 * The Figma cards carry no image fill — they are empty windows — and there are
 * no client portraits in the project, so these are the project's own work
 * images standing in so the lattice can be judged with pictures in it. They
 * are artwork, not people: swap each `image` for a real portrait and nothing
 * else changes.
 *
 * Six files across eight cards, so two repeat. The cards are `aria-hidden`, so
 * nothing is announced as a photo of anyone.
 */
const STANDIN = [
  '/images/works/meridian.png',
  '/images/works/olan-02.png',
  '/images/works/olan-03.png',
  '/images/works/olan-04.png',
  '/images/works/olan-05.png',
  '/images/works/works-visual.png',
] as const

/**
 * Figma's own copy for review 01, kept verbatim for reference.
 *
 * Whitespace normalised — the Figma text node contains hard line breaks and
 * double spaces from manual wrapping, and a trailing open-quote glyph that is
 * really the decorative mark rendered separately (`0:119`).
 */
const FIGMA_REVIEW_01 =
  'The Neuvo team is highly creative, responsive and collaborative. Over the ' +
  'years they have become an extension of our Product Design and Research ' +
  'team. Thank you for consistently delivering high quality Design under ' +
  'tight deadlines'

export const REVIEWS: readonly Review[] = [
  {
    id: 'review-01',
    name: 'Malini Leveque',
    company: 'Citrix',
    designation: 'Vice President, Product Design and Research',
    quote: FIGMA_REVIEW_01,
    image: STANDIN[0],
    approved: false,
  },
  {
    id: 'review-02',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. They took a brief that was mostly instinct and gave ' +
      'it a shape we could argue about, which is the part nobody else does.',
    image: STANDIN[1],
    approved: false,
  },
  {
    id: 'review-03',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. Six weeks from first call to a running product, and ' +
      'the parts we have not touched since are the parts they insisted on.',
    image: STANDIN[2],
    approved: false,
  },
  {
    id: 'review-04',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. We came for a rebrand and left with a design system ' +
      'our engineers actually use. The handover was a day, not a quarter.',
    image: STANDIN[3],
    approved: false,
  },
  {
    id: 'review-05',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. What stood out was how much they cut. Every review ' +
      'ended with fewer screens than it started with, and the thing got faster.',
    image: STANDIN[4],
    approved: false,
  },
  {
    id: 'review-06',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. They shipped alongside our team rather than handing ' +
      'over a folder, and the difference showed the first week after launch.',
    image: STANDIN[5],
    approved: false,
  },
  {
    id: 'review-07',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. Clear pricing, clear scope, and a weekly call that ' +
      'was never longer than it needed to be.',
    image: STANDIN[0],
    approved: false,
  },
  {
    id: 'review-08',
    name: 'Client name pending',
    company: 'Company pending',
    designation: 'Role pending',
    quote:
      'Placeholder review. Three years on we still route new work through them, ' +
      'which is the only endorsement that really counts.',
    image: STANDIN[1],
    approved: false,
  },
] as const

/** Autoplay dwell per review, ms. */
export const REVIEW_INTERVAL = 5000

/**
 * How many reviews are on screen at once — the active portrait plus seven
 * faded ones filling the lattice. With eight reviews that is all of them, so
 * nothing is parked; the constant stays so a ninth review degrades sensibly
 * rather than overlapping slot 0.
 */
export const VISIBLE_CARDS = 8

/**
 * Where each review sits, by distance from the active one.
 *
 * This is a LATTICE, not a cluster. The reference arranges the cards in three
 * ragged columns — a narrow one at the left, a wide centre column holding the
 * active portrait, and a mid-width one to its right — with the boxes stacked
 * vertically and offset between columns. An earlier pass fanned five cards
 * around the active one and read as a pile rather than as the field in the
 * design.
 *
 * `x` and `y` are percentages of the ACTIVE card's own box, which is what a
 * CSS percentage translate resolves against. Every slot therefore uses one
 * element size and `scale` alone sets how big a card looks, so a review moving
 * between columns animates on `transform` and never on width or height.
 *
 * Distance 0 is the active portrait: the centre column, upright, opaque, and
 * the only card with a real shadow. The rest step outward through the columns
 * in the order the carousel will walk them, so advancing one review moves
 * every card one slot along the lattice and the whole field travels.
 *
 * Row pitch in the centre column is 112% of a card. The reference measures
 * ~104% (235px boxes on a 240px pitch), but that was tuned when the cards were
 * empty tints where a few pixels of overlap were invisible; with pictures in
 * them the same-scale neighbours above and below clipped the active portrait by
 * about 15px, so the pitch opens up just enough to clear it.
 *
 * Hand-authored and deterministic — never generated, never random — the same
 * rule the System field follows.
 */
export type CardSlot = {
  x: number
  y: number
  scale: number
  rotate: number
  opacity: number
  z: number
}

/** Column scales, from the reference's box widths relative to the active one. */
const COL_NARROW = 0.585
const COL_MID = 0.683

export const CARD_SLOTS: readonly CardSlot[] = [
  // 0 — the active portrait, centre column.
  { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, z: 60 },
  // 1 — centre column, directly above it.
  { x: 0, y: -112, scale: 1, rotate: 0, opacity: 0.3, z: 50 },
  // 2 — right column, upper.
  { x: 96, y: -88, scale: COL_MID, rotate: 0, opacity: 0.26, z: 40 },
  // 3 — right column, level with the portrait.
  { x: 96, y: 18, scale: COL_MID, rotate: 0, opacity: 0.24, z: 40 },
  // 4 — left column, upper.
  { x: -84, y: -76, scale: COL_NARROW, rotate: 0, opacity: 0.24, z: 30 },
  // 5 — left column, level with the portrait.
  { x: -84, y: 24, scale: COL_NARROW, rotate: 0, opacity: 0.22, z: 30 },
  // 6 — centre column, below it.
  { x: 0, y: 112, scale: 1, rotate: 0, opacity: 0.22, z: 20 },
  // 7 — left column, lower.
  { x: -84, y: 126, scale: COL_NARROW, rotate: 0, opacity: 0.18, z: 20 },
] as const

/** Where cards wait when the set is longer than the lattice. */
export const CARD_PARKED: CardSlot = {
  x: 0,
  y: 190,
  scale: 0.5,
  rotate: 0,
  opacity: 0,
  z: 0,
}

/**
 * Purely decorative boxes that finish the lattice.
 *
 * The reference shows more boxes than there are reviews. These hold no
 * portrait and never move — they are the parts of the field the carousel does
 * not walk through, and they stop the columns ending abruptly at the edge of
 * the composition.
 *
 * They widen the field rather than deepening it. Earlier decor sat two card
 * heights ABOVE the active portrait, which put a pale box directly behind the
 * heading, and one two heights below, which the viewport cut through the
 * middle. The section is one viewport tall, so vertical room is the scarce
 * one.
 */
export const CARD_DECOR: readonly CardSlot[] = [
  { x: 96, y: 123, scale: COL_MID, rotate: 0, opacity: 0.16, z: 10 },
  // A fourth column further left, to widen the field rather than deepen it.
  { x: -168, y: -28, scale: COL_NARROW, rotate: 0, opacity: 0.14, z: 10 },
  { x: -168, y: 74, scale: COL_NARROW, rotate: 0, opacity: 0.12, z: 10 },
] as const

/** Slot for a review `distance` steps ahead of the active one. */
export function slotFor(distance: number): CardSlot {
  return distance < CARD_SLOTS.length ? CARD_SLOTS[distance] : CARD_PARKED
}

/** Distance from `active` to `index`, walking forward with wraparound. */
export function distanceFrom(index: number, active: number, total: number): number {
  return (index - active + total) % total
}

/**
 * What a card shows when it has no portrait.
 *
 * Initials once a review is approved, and its position in the set until then.
 * The placeholder entries all share the name "Client name pending", so
 * initials would print "CP" on all eight cards — a numbered card is both
 * legible and honest about the content being unfilled, and it lines up with
 * the pagination. Approving an entry switches it to initials with no other
 * change.
 */
export function cardLabel(review: Review, index: number): string {
  return review.approved ? monogram(review.name) : String(index + 1).padStart(2, '0')
}

/** Initials for the monogram a review without a photo falls back to. */
export function monogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return '—'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}
