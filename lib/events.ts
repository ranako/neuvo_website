/**
 * Recent Events — Figma `Home Page` (0:81), band y7556–8643.
 *
 * Nodes: the dark panel `0:140`/`0:141` with its glow ellipse `0:143`, the
 * header `0:180` (label `0:185`, title `0:186`, View Past Events `0:187`), the
 * featured card `0:191` (notched shape `0:192`, content `0:214`, QR panel
 * `0:234`) and the community CTAs `0:246`.
 *
 * The CTAs are INSIDE the dark panel in Figma too — the panel runs to y8643
 * and `0:246` sits at y8540. The reference screenshot shows them on white only
 * because nothing had been built yet.
 *
 * Content lives here, so the event can be replaced without touching a
 * component.
 */

export type EventDetails = {
  /** Headline for the featured event. */
  title: string
  /** One sentence. Long enough to say something, short enough to keep the
      hierarchy — see the note on `0:218` below. */
  blurb: string
  venue: string
  date: string
  /** Text inside the black pill, arrow to its left. */
  time: string
  /**
   * The QR image, once there is one. Drop the file in `public/images/events/`
   * and set this — the panel swaps its placeholder for the image and nothing
   * else changes.
   *
   * Undefined on purpose. Figma's QR node (`0:236`) exports as a fully
   * transparent PNG, and generating a scannable code would mean encoding a
   * destination nobody has chosen — `joinUrl` below is still a bare
   * `discord.gg/` with no invite on it, so a code pointing at it would look
   * finished while going nowhere.
   */
  qrSrc?: string
  phone: string
  email: string
  /** Where the QR should point once it exists. */
  joinUrl: string
}

/**
 * The third column and the topic chips (`detailsLabel`, `detailsLines`,
 * `detailsNote`, `topicsLabel`, `topics`) have NO counterpart in Figma — that area of the card is empty
 * in the design and the ticket read as half-used at this width. The copy is a
 * placeholder describing a session nobody has confirmed, and it needs sign-off
 * or replacing before launch. Emptying `detailsLines` removes the column
 * cleanly.
 *
 * Two pieces of Figma copy are deliberately not used.
 *
 *  - `0:218`, the description, is Lorem: "It is a long established fact that a
 *    reader will be distracted…" repeated twice. Replaced with a sentence that
 *    describes the event — also placeholder, and also unconfirmed.
 *  - `0:232`, "It is a long established fact that asssss", is Lorem sitting
 *    under the phone number with no apparent purpose. Dropped rather than
 *    reproduced.
 *
 * Two are corrected rather than copied:
 *
 *  - The label reads "03 — Recent Event's" in Figma. The brief writes it
 *    without the apostrophe, which is also correct English.
 *  - The event title reads "Discover Ai Design" in Figma; "AI" is the right
 *    capitalisation and the brief writes it that way.
 *  - The email reads "@neuvocommunity@gmail.com" in Figma, with a leading `@`
 *    that makes it invalid. Rendered as the address that actually works.
 */
export const FEATURED_EVENT: EventDetails = {
  title: 'Discover AI Design',
  blurb:
    'Explore how artificial intelligence is reshaping the way we think, ' +
    'design, and build digital experiences.',
  venue: 'Seminar Hall CB',
  date: '10th March 2026',
  time: 'Time 10:00 PM Onwards',
  phone: '+91 9408349922',
  email: 'neuvocommunity@gmail.com',
  joinUrl: 'https://discord.gg/',
}

/** Section label — Figma `0:185`, minus the stray apostrophe. */
export const EVENTS_LABEL = '03 — Recent Events'

/**
 * Standfirst under the title, in the header — NOT in the ticket.
 *
 * PLACEHOLDER COPY. Figma has no paragraph here; this fills the void beside
 * the title and above the View Past Events pill, and describes the series
 * rather than the one event on the ticket. Needs sign-off or replacing.
 */
export const EVENTS_STANDFIRST =
  'A recurring gathering for the people who build — short talks, live ' +
  'teardowns and working sessions, hosted by Neuvo and open to the community.'

/**
 * The notched card boundary — Figma `0:192`, a 1063x406 rectangle with
 * circles subtracted from its edges.
 *
 * MEASURED from the ellipse positions in the file:
 *  - nine r15 circles down each side, centred exactly ON the edge, pitch
 *    45.16px (406 / 9)
 *  - the right column is offset 15.8px up from the left, so the two sides are
 *    staggered rather than aligned — visible in the reference
 *  - one r40 circle centred on the top edge and one on the bottom, both at
 *    x778 of 1063 = 73.2% across
 *
 * The card keeps nine notches per side at any height, so the count is fixed
 * and the pitch is a fraction of the card rather than a hard pixel value.
 */
export const NOTCHES = {
  /** Notches per side. */
  count: 9,
  /** Small notch radius, in px — it should not grow with the card. */
  radius: 15,
  /** Big notch radius, top and bottom. */
  capRadius: 40,
  /** Where the big notches sit across the card. */
  capAt: '73.2%',
  /** Right column offset, as a fraction of one pitch. */
  stagger: -0.35,
} as const

/**
 * Background shapes behind the ticket.
 *
 * Glass has nothing to blur on a near-black band, so these are what make the
 * card read as glass rather than as a translucent grey rectangle. They sit
 * BEHIND it and are deliberately soft and low-contrast — the blur is doing the
 * work, not the shapes.
 *
 * They drift continuously. Every position, amplitude and period below is
 * hand-authored and deterministic — never generated, never random, the same
 * rule the System field follows — so the motion is identical on every load and
 * for every visitor. Percentages of the section, so the arrangement holds at
 * any width, and the whole layer is static under `prefers-reduced-motion`.
 */
export type DecorSphere = {
  /** Centre, as a percentage of the section. */
  x: number
  y: number
  /** Diameter, as a percentage of section WIDTH, so spheres stay circular. */
  size: number
  /** `light` is a white bloom, `warm` picks up the brand red. */
  tone: 'light' | 'warm'
  opacity: number
  /**
   * Drift amplitude in vw, i.e. the sphere travels from its position to
   * position + (dx, dy) and back, forever. Signs set the direction.
   */
  dx: number
  dy: number
  /**
   * Seconds for one leg of the drift, and for one leg of the size breathe.
   *
   * These are co-prime on purpose. Equal or harmonic periods would put the
   * group back in step every few cycles and the whole field would visibly
   * pulse together; 19/23/29 against 17/21/27 means the arrangement does not
   * repeat for over an hour, so it never reads as a loop.
   */
  drift: number
  breathe: number
  /**
   * Negative, so each sphere starts partway through its own cycle rather than
   * every sphere setting off from its resting position at once.
   */
  delay: number
}

/**
 * Three, not five. Five filled the band and the ticket had no quiet ground to
 * sit on; at three each one is legible as a shape moving behind the glass,
 * which is the whole point of them.
 */
export const DECOR_SPHERES: readonly DecorSphere[] = [
  {
    x: 20,
    y: 55,
    size: 24,
    tone: 'light',
    opacity: 0.5,
    dx: 3.4,
    dy: -2.2,
    drift: 23,
    breathe: 17,
    delay: 0,
  },
  {
    x: 52,
    y: 30,
    size: 15,
    tone: 'warm',
    opacity: 0.55,
    dx: -2.8,
    dy: 3,
    drift: 29,
    breathe: 21,
    delay: -7,
  },
  {
    x: 79,
    y: 66,
    size: 19,
    tone: 'warm',
    opacity: 0.44,
    dx: 2.4,
    dy: 2.2,
    drift: 19,
    breathe: 27,
    delay: -13,
  },
] as const

export type DecorLine = {
  /** Left edge and vertical centre, as percentages of the section. */
  x: number
  y: number
  /** Length, as a percentage of section width. */
  length: number
  /** Degrees. Shallow angles only — these should read as drift, not diagonals. */
  angle: number
  opacity: number
  /** Drift in vw, applied after the rotation, so `dy` is across the line. */
  dx: number
  dy: number
  /** Seconds per leg. Co-prime with each other and with the sphere periods. */
  drift: number
  delay: number
  /**
   * A ball that runs the length of the line, end to end, forever. Seconds for
   * one pass, and a negative offset so the three are never in step.
   */
  ballDur: number
  ballDelay: number
  /** Diameter in px at 1440; scales with the section. */
  ballSize: number
  /** A light streak travelling the same way at its own pace. */
  streakDur: number
  streakDelay: number
}

export const DECOR_LINES: readonly DecorLine[] = [
  {
    x: -4, y: 30, length: 52, angle: -7, opacity: 0.42,
    dx: 2.6, dy: 1.4, drift: 31, delay: -5,
    ballDur: 13, ballDelay: 0, ballSize: 9,
    streakDur: 17, streakDelay: -4,
  },
  {
    x: 38, y: 68, length: 66, angle: 5, opacity: 0.34,
    dx: -2.2, dy: -1.6, drift: 37, delay: -17,
    ballDur: 19, ballDelay: -6, ballSize: 7,
    streakDur: 23, streakDelay: -11,
  },
  {
    x: 12, y: 88, length: 44, angle: -3, opacity: 0.26,
    dx: 1.8, dy: 1.1, drift: 41, delay: -9,
    ballDur: 11, ballDelay: -3, ballSize: 6,
    streakDur: 29, streakDelay: -19,
  },
] as const

/**
 * Balls on circular paths.
 *
 * The drifting blooms give the band depth and the line balls give it a
 * direction; these give it something that plainly never stops. A zero-size
 * wrapper spins and the ball sits at `radius` from its centre, which is the
 * cheapest honest orbit in CSS — one `rotate` per orbit, composited, and
 * exactly periodic so it cannot drift out of position over a long session.
 *
 * Radii in vw so the orbits scale with the section. Periods co-prime with
 * every other period in this file.
 */
export type DecorOrbit = {
  /** Centre of the orbit, as a percentage of the section. */
  cx: number
  cy: number
  /** Orbit radius, in vw. */
  radius: number
  /** Ball diameter, in px at 1440. */
  size: number
  /** Seconds for one revolution. Negative reverses it. */
  dur: number
  delay: number
  opacity: number
}

export const DECOR_ORBITS: readonly DecorOrbit[] = [
  { cx: 26, cy: 46, radius: 9, size: 8, dur: 43, delay: -12, opacity: 0.7 },
  { cx: 68, cy: 58, radius: 6.5, size: 6, dur: 53, delay: -31, opacity: 0.55 },
  { cx: 88, cy: 34, radius: 4.5, size: 5, dur: 37, delay: -5, opacity: 0.45 },
] as const

/* ────────────────────────────────────────────────────────────────────────────
 * Entrance animation
 * ──────────────────────────────────────────────────────────────────────────── */

/**
 * LOOP MODE. The only switch, and not exposed in the UI.
 *
 * `false` (current) — the entrance plays ONCE when the section reaches the
 *           viewport and holds the final state permanently. No reset child is
 *           built, and everything the timeline wrote is handed back to CSS on
 *           completion.
 * `true`  — play -> complete -> hold 1.8s -> reset 0.7s -> replay, forever.
 *           A development aid only: on screen it reads as the section endlessly
 *           reappearing, which is why it is off.
 */
export const LOOP_ANIMATION = false

/**
 * Master timeline, in seconds.
 *
 * Where each CHILD timeline starts, not where each element does — the beats
 * inside a group live in that group's own child in `useEventsEntry`, so
 * retiming the whole card is one number here rather than four.
 *
 *   0.00  header    label -> title -> pill      (ends 1.05)
 *   0.60  card      the surface                 (ends 1.30)
 *   0.85  details   heading -> ... -> contact   (ends 1.83)
 *   1.45  qr        the panel                   (ends 2.10)
 *   1.80  cta       the buttons                 (ends 2.40)
 *   2.40  COMPLETE  nothing is still moving
 *   4.20  HOLD ends
 *   4.90  reset ends, cycle repeats
 *
 * `COMPLETE_AT` is deliberately the end of the LAST child, not an estimate:
 * the hold cannot begin while the CTA, the QR panel or the card is still
 * arriving, which is what stops the loop restarting early.
 *
 * Groups overlap so the section reads as one composition assembling. Every
 * element travels 14-30px; nothing rotates, springs or overshoots.
 */
export const EVENTS_TIMING = {
  HEADER_AT: 0,
  CARD_AT: 0.6,
  DETAILS_AT: 0.85,
  QR_AT: 1.45,
  CTA_AT: 1.8,

  /** End of the entrance — the CTA child's last frame. */
  COMPLETE_AT: 2.4,

  /** How long the finished composition is held before the reset. */
  HOLD: 1.8,

  /** The reset pass back to the pre-entry state. */
  RESET: 0.7,

  /** Default per-element duration inside the children. */
  STEP: 0.6,
} as const

/** One full loop: entrance, hold, reset. */
export const EVENTS_CYCLE =
  EVENTS_TIMING.COMPLETE_AT + EVENTS_TIMING.HOLD + EVENTS_TIMING.RESET
