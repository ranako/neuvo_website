/**
 * Our System — the service graph.
 *
 * Content, wording and typography come from Figma (`Frame 170` 0:304,
 * `0:384`, `Frame 241` 0:310 on the Home Page). Composition, density and
 * interaction feel follow the Ramotion reference. The entrance choreography is
 * taken from the supplied screen recording (see `TIMING`), and the opening Venn
 * geometry from the supplied screenshot.
 *
 * The field is a 1440x700 canvas whose centre is (720, 350). Every node stores
 * its centre as a **percentage of that canvas**, so the whole graph scales with
 * its container and no breakpoint recomputes a coordinate.
 *
 * Positions are hand-authored and deterministic — never generated, never
 * random — so the composition is reproducible and tunable. They are also
 * deliberately irregular: no shared rows, no shared columns, no mirror symmetry
 * between the two halves.
 */

export type ServiceSide = 'brand' | 'product'

/**
 * `core` is one of the six approved service groups — dark pill, icon, and the
 * icon/label/arrow hover. `context` is a supporting node: quieter, outside the
 * outer ring, and no arrow interaction.
 */
export type ServiceTier = 'core' | 'context'

/**
 * Icon keys, resolved to components in `ServiceNode`. Kept as strings so the
 * data stays free of JSX and can be edited without touching a component.
 */
export type ServiceIcon = 'branding' | 'logo' | 'uiux' | 'web' | 'app' | 'motion'

/** One face of a hover preview card. */
export type ServicePreview = {
  /** Path under /public. */
  src: string
  /** Empty string marks it decorative — the pill already names the service. */
  alt: string
}

export type ServiceNode = {
  id: string
  label: string
  side: ServiceSide
  tier: ServiceTier
  /** Core nodes only. */
  icon?: ServiceIcon
  /** Node centre, as a percentage of the 1440x700 canvas. */
  x: number
  y: number
  /** Reveal order within the tier. The delay is derived — never stored. */
  order: number
  /**
   * Front card of the hover preview. Omit and the node gets the pill hover
   * only — no empty card, no broken image.
   */
  preview?: ServicePreview
  /** Back card. Only rendered when `preview` is also set. */
  secondaryPreview?: ServicePreview
}

/**
 * Below this width the radial field is abandoned for a stacked layout, and the
 * hover interaction is switched off. Kept here so the data, the CSS and the
 * components agree on one number.
 */
export const POLAR_MIN_WIDTH = 1024

/** Field geometry, in canvas units. */
export const GRAPH = {
  VIEW_W: 1440,
  VIEW_H: 700,
  CX: 720,
  CY: 350,
  /** Outer ring — very slightly elliptical, echoing Figma's 662x632. */
  RING_OUTER: { rx: 356, ry: 336 },
  /** Inner ring. 215/356 ≈ 0.60, the reference's inner-to-outer proportion. */
  RING_MID: 215,
  AXIS: { x1: 196, x2: 1244, capR: 4 },
} as const

/**
 * The opening Venn — two overlapping circles labelled Brand / Mastery Area /
 * Product, which the entrance then pulls apart into the axis.
 *
 * MEASURED from `refrence.mp4`, not from the screenshot: circles of r117 whose
 * centres sit 105 apart (d/r = 0.897), body `#434343` with a distinctly darker
 * `#262626` lens. The reference's settled axis spans 1025px against our 1048,
 * so its geometry scales onto this canvas by 1.0224 — r120, centres 108 apart.
 *
 * The lens is a real path, not `mix-blend-mode: multiply`. Multiply of the body
 * colour on itself lands near `#121212`, far darker than the reference's
 * `#262626`: the two tones are a designed pair, not a blend result. A path also
 * lets the lens fade independently the moment the circles merge, which is what
 * the reference does (`GRAPH_ANIMATION_ANALYSIS.md` section 2).
 */
export const VENN = {
  r: 120,
  /**
   * Half the distance between the two centres.
   *
   * Re-measured off `reference_100ms`: the static Venn spans 338px with r118,
   * so the centres sit 102px apart. Scaled onto this canvas that is 104, i.e.
   * 52 either side of the middle.
   */
  offset: 52,
  /** The circle body. Lighter than the pills, as in the reference. */
  fill: '#434343',
  /** The overlap. Our existing ink, standing in for the reference's #262626. */
  lensFill: '#242424',
  /** Label centres, in canvas units — inside each crescent, and the lens. */
  labelBrandX: 600,
  labelProductX: 840,
} as const

/**
 * The two poles at their resting positions — Figma `0:315` / `0:316`, sitting
 * just above the axis at its far ends.
 */
export const AXIS_LABELS = [
  { id: 'brand', label: 'Brand', side: 'brand' as ServiceSide, x: 8.0, y: 48.6 },
  { id: 'product', label: 'Product', side: 'product' as ServiceSide, x: 91.5, y: 48.6 },
]

/**
 * The Mastery Area caption. It starts inside the Venn's overlap and rises to
 * the crown of the field, which is where the reference parks it.
 *
 * This replaces the earlier "Design systems" split pill: design systems is not
 * one of the six approved core services, and the reference uses this position
 * for the Mastery label rather than for a service.
 */
export const MASTERY = { line1: 'Mastery', line2: 'Area', x: 50, y: 5 }

/**
 * The six approved core service groups. Related services are grouped into one
 * pill rather than split, to keep the core set small and legible.
 *
 * Positions are irregular by construction — six distinct y values and six
 * distinct x values, with the two halves deliberately not mirrored.
 */
/**
 * Hover previews reuse existing project imagery from `public/images/works/`.
 * There are six images and six core services, so each gets its own front card;
 * the back card repeats a neighbour. These are stand-ins, not claims about
 * which project belongs to which service — swap `src`/`alt` for per-service
 * artwork when it exists and nothing else changes.
 */
const WORKS = {
  meridian: '/images/works/meridian.png',
  olan02: '/images/works/olan-02.png',
  olan03: '/images/works/olan-03.png',
  olan04: '/images/works/olan-04.png',
  olan05: '/images/works/olan-05.png',
  visual: '/images/works/works-visual.png',
} as const

const CORE: ServiceNode[] = [
  { id: 'branding', label: 'Branding', side: 'brand', tier: 'core', icon: 'branding', x: 40.8, y: 33.1, order: 0,
    preview: { src: WORKS.meridian, alt: '' }, secondaryPreview: { src: WORKS.olan02, alt: '' } },
  { id: 'ui-ux', label: 'UI/UX Design', side: 'product', tier: 'core', icon: 'uiux', x: 60.3, y: 36.9, order: 1,
    preview: { src: WORKS.olan04, alt: '' }, secondaryPreview: { src: WORKS.olan05, alt: '' } },
  { id: 'web', label: 'Web Design / Development', side: 'brand', tier: 'core', icon: 'web', x: 41.7, y: 47.1, order: 2,
    preview: { src: WORKS.visual, alt: '' }, secondaryPreview: { src: WORKS.olan04, alt: '' } },
  { id: 'app', label: 'App Design / Development', side: 'product', tier: 'core', icon: 'app', x: 61.5, y: 57.4, order: 3,
    preview: { src: WORKS.olan05, alt: '' }, secondaryPreview: { src: WORKS.olan03, alt: '' } },
  { id: 'logo', label: 'Logo Design', side: 'brand', tier: 'core', icon: 'logo', x: 40.6, y: 60.7, order: 4,
    preview: { src: WORKS.olan02, alt: '' }, secondaryPreview: { src: WORKS.meridian, alt: '' } },
  { id: 'motion', label: 'Graphic & Motion Design', side: 'brand', tier: 'core', icon: 'motion', x: 49.0, y: 73.0, order: 5,
    preview: { src: WORKS.olan03, alt: '' }, secondaryPreview: { src: WORKS.visual, alt: '' } },
]

/**
 * Supporting context nodes, outside the outer ring.
 *
 * Labels are PLACEHOLDERS and deliberately generic: naming real adjacent
 * disciplines here would publish service claims that have not been approved.
 * Replace the `label` values when approved copy arrives — nothing else changes,
 * and no component hardcodes any of it.
 *
 * Scattered rather than ranked: four per side at four different heights, with
 * the left and right columns offset so the two sides never read as a mirrored
 * pair.
 */
export const CONTEXT_LABELS_ARE_PLACEHOLDERS = true

const CONTEXT: ServiceNode[] = [
  // Placed around the ring's perimeter at varied angles rather than in two
  // vertical columns. Columns left a dead band between the context nodes and
  // the ring, and read as a grid; this fills the ring's upper and lower flanks
  // and never repeats an angle. Each one is just outside the outer ellipse
  // (normalised radius 1.05-1.8), so the "inside the rings" reading holds.
  { id: 'context-1', label: 'Context 01', side: 'brand', tier: 'context', x: 27.1, y: 29.3, order: 0 },
  { id: 'context-2', label: 'Context 02', side: 'brand', tier: 'context', x: 17.4, y: 40.0, order: 2 },
  { id: 'context-3', label: 'Context 03', side: 'brand', tier: 'context', x: 17.7, y: 67.1, order: 4 },
  { id: 'context-4', label: 'Context 04', side: 'brand', tier: 'context', x: 29.2, y: 84.3, order: 6 },
  { id: 'context-5', label: 'Context 05', side: 'product', tier: 'context', x: 73.3, y: 26.4, order: 1 },
  { id: 'context-6', label: 'Context 06', side: 'product', tier: 'context', x: 81.9, y: 45.7, order: 3 },
  { id: 'context-7', label: 'Context 07', side: 'product', tier: 'context', x: 83.0, y: 62.9, order: 5 },
  { id: 'context-8', label: 'Context 08', side: 'product', tier: 'context', x: 71.5, y: 87.1, order: 7 },
]

export const SERVICE_NODES: ServiceNode[] = [...CORE, ...CONTEXT]

/**
 * Entrance timing, in ms, derived from the supplied recording.
 *
 * OBSERVED sequence, sampled every 133ms through the transition: the Venn holds
 * -> the circles stretch to the ends through a liquid bridge (fast, ~200ms) ->
 * the blobs collapse onto the axis caps while the bridge thins into the dotted
 * axis -> icon chips pop at each pill position -> the chips expand horizontally
 * into full pills, revealing their labels -> context nodes settle last.
 *
 * Slowed deliberately from the first pass, which ran the whole sequence in
 * ~2.2s and read as hurried. The motion now takes ~2.6s and is preceded by a
 * 2s hold on the Venn.
 */
export const TIMING = {
  /**
   * The Venn holds for two full seconds before anything moves. It is the
   * section's opening image, not a loading state — the reader should have time
   * to read Brand / Mastery Area / Product before it takes itself apart.
   */
  VENN_HOLD: 2000,
  /** Circles stretch, pinch off and collapse onto the axis caps. */
  VENN_SPREAD: 1000,
  /** Venn labels hand over to the axis labels as the circles begin to move. */
  VENN_LABEL_OUT: 400,
  /** Mastery rises from the lens to the crown. */
  MASTERY: 1000,
  /**
   * The axis is the bridge. It starts drawing almost as soon as the circles
   * begin to move, so the two blobs are always travelling ALONG a line rather
   * than floating apart with nothing between them.
   *
   * Captured at 2600ms with the old 2560 delay, the frame showed two
   * disconnected ellipses in empty space — the reference never has that moment,
   * because its liquid bridge thins directly into the axis.
   */
  AXIS_IN: 700,
  AXIS_IN_DELAY: 2120,
  /** Rings arrive under the forming system. */
  RING_FADE: 560,
  RING_SETTLE: 1200,
  RING_DELAY: 2620,
  /** Axis end caps land as the circles finish collapsing. */
  AXIS_CAPS: 320,
  AXIS_CAPS_DELAY: 2900,
  /**
   * Pole labels arrive while the blobs are still travelling, so Brand and
   * Product are waiting at the ends the circles are heading for — the reference
   * has them in place well before the collapse finishes.
   */
  LABEL: 620,
  LABEL_DELAY: 2250,
  /** Icon chips pop in at each core position. */
  CHIP: 400,
  CHIP_BASE: 2950,
  CHIP_STEP: 80,
  /** Chips expand into pills, revealing the label. */
  EXPAND: 560,
  EXPAND_BASE: 3250,
  EXPAND_STEP: 100,
  /** Context nodes last, translating inward. */
  CONTEXT: 500,
  CONTEXT_BASE: 3700,
  CONTEXT_STEP: 60,
  /** When the blobs finally fade, after they have pinched down to dots. */
  VENN_FADE: 260,
  VENN_FADE_DELAY: 2860,
} as const

/**
 * The morphing silhouette, generated per frame from measured geometry.
 *
 * Three numbers describe it at any instant: the bulb radius `R`, how far each
 * bulb sits from the centre `off`, and the half-thickness where the two halves
 * meet `neck`. Every value comes from `animation_match_loop_pack`, sampled
 * frame by frame — see MORPH_TRACK below.
 *
 * SHAPE. The reference is not a teardrop and not an hourglass. At any moment
 * past the merge it is a near-COMPLETE CIRCLE at each end, joined by a
 * straight hairline bar, with a short concave fillet where the bar meets the
 * circle. The first implementation released the taper at the bulb's bottom and
 * gave it handles proportional to the distance to the centre, which swept the
 * curve across the whole half-span — the bulbs read as spindles roughly 3.7x
 * too long (`.match/zoom/pair_2.80.png`).
 *
 * The fix is geometric rather than tuned: the bar leaves the circle at the
 * height the bar itself has. Solving `sin(phi) = neck / R` for the release
 * angle does that, and it also collapses to the exact Venn for free — when
 * `neck = sqrt(R^2 - off^2)` the release point lands precisely on the centre
 * line, the fillet degenerates to zero length, and each half is a
 * mathematically exact circle. No separate parameter, no special case.
 */
export type Silhouette = {
  /** Bulb radius. */
  R: number
  /** Bulb centre, as a distance from the canvas centre. */
  off: number
  /** Half-thickness of the bar where the two halves meet. */
  neck: number
}

/** The Venn — the state the entrance opens on. */
export const VENN_SHAPE: Silhouette = {
  R: VENN.r,
  off: VENN.offset,
  neck: Math.sqrt(VENN.r * VENN.r - VENN.offset * VENN.offset),
}

/** Collapsed onto the axis: the end cap joined by a hairline. */
export const AXIS_SHAPE: Silhouette = {
  R: GRAPH.AXIS.capR,
  off: GRAPH.CX - GRAPH.AXIS.x1,
  neck: 0.9,
}

/** How far each half reaches past the centre line, to hide the seam. */
const SEAM_OVERLAP = 1.5

/**
 * One half of the silhouette. `dir` is -1 for the left bulb, +1 for the right.
 *
 * Command signature is constant (M C A C Z) at every value, so the shape stays
 * continuous even though it is regenerated each frame.
 */
export function silhouette(dir: -1 | 1, { R, off, neck }: Silhouette): string {
  const { CX, CY } = GRAPH
  const bx = CX + dir * off
  // The two halves overlap slightly rather than butting up on the centre line:
  // two paths each covering half a pixel do not add up to one opaque pixel.
  const joinX = CX - dir * SEAM_OVERLAP

  const clamp = (v: number) => Math.min(1, Math.max(0, v))

  /*
   * The bar leaves the circle at its own height, so the release angle is
   * `asin(neck / R)`. `flare` lifts the release a little further up the circle
   * and is what turns a right-angled notch into the reference's concave
   * fillet; it is proportional to the radius, and it vanishes as the two
   * halves close up so the Venn stays an exact pair of circles.
   */
  const sinFlat = clamp(neck / R)
  const bare = Math.max(0, off - R * Math.sqrt(1 - sinFlat * sinFlat))
  // 0.56R, measured: in the reference the neck meets the circle around four
  // o'clock and the concave blend runs for roughly one and a half radii. At
  // 0.3R the joint was half that length and read as an abrupt notch.
  const flare = Math.min(R * 0.56, bare * 0.6)

  const sinPhi = clamp((neck + flare) / R)
  const cosPhi = Math.sqrt(1 - sinPhi * sinPhi)
  const px = bx - dir * R * cosPhi
  const py = R * sinPhi

  const gap = Math.abs(joinX - px)
  // Handle at the circle, along the arc's own tangent, so the fillet meets it
  // without a crease. Handle at the bar end long enough that the rest of the
  // segment is straight — that straight run IS the bar.
  /*
   * Fitted against the reference's measured taper profile (half-height versus
   * distance from the bulb centre, in units of R). These straddle it within
   * 0.05R at every sample; the alternatives tried were uniformly 0.06R thin.
   */
  const h1 = flare * 1.15
  const hBar = Math.max(0, gap - flare * 2.8)

  const n = (v: number) => Math.round(v * 100) / 100
  // Major arc around the outside whenever the release sits above the equator.
  const large = sinPhi < 1 ? 1 : 0
  const sweep = dir === -1 ? 0 : 1

  return [
    `M ${n(joinX)},${n(CY - neck)}`,
    // Fillet up into the circle.
    `C ${n(joinX + dir * hBar)},${n(CY - neck)} ${n(px - dir * h1 * sinPhi)},${n(CY - py + h1 * cosPhi)} ${n(px)},${n(CY - py)}`,
    // The circle itself, the long way round the outside.
    `A ${n(R)},${n(R)} 0 ${large},${sweep} ${n(px)},${n(CY + py)}`,
    // Mirrored fillet back down to the bar.
    `C ${n(px - dir * h1 * sinPhi)},${n(CY + py - h1 * cosPhi)} ${n(joinX + dir * hBar)},${n(CY + neck)} ${n(joinX)},${n(CY + neck)}`,
    'Z',
  ].join(' ')
}

/** The overlap, drawn darker on top of the two halves while they overlap. */
export function lensPath({ R, off }: Silhouette): string {
  const { CX, CY } = GRAPH
  if (off >= R) return ''
  const h = Math.sqrt(R * R - off * off)
  const n = (v: number) => Math.round(v * 100) / 100
  return [
    `M ${n(CX)},${n(CY - h)}`,
    `A ${n(R)},${n(R)} 0 0,1 ${n(CX)},${n(CY + h)}`,
    `A ${n(R)},${n(R)} 0 0,1 ${n(CX)},${n(CY - h)}`,
    'Z',
  ].join(' ')
}

/**
 * The morph, as measured rather than as an ease.
 *
 * `[R, off, neck]` in canvas units, sampled every 0.1s from the moment the
 * circles begin to part. Read off `animation_match_loop_pack/reference_100ms`
 * (bulb radius and silhouette extent per frame) and the 30fps pass over the
 * morph window for the waist, then scaled onto this canvas by 1.0224 — the
 * ratio of our axis half-span to the reference's.
 *
 * Fitting eases to this was the wrong tool. Radius, separation and waist run
 * on three unrelated curves: the waist collapses 108 -> 5 in 0.3s while the
 * radius takes the full 1.6s. Sampling the measurement directly removes the
 * fitting error entirely.
 *
 * Separation is measured as the distance between the two BULB CENTRES, each
 * found as the column with the tallest run of dark pixels. Deriving it from
 * the silhouette's outer extent instead — the obvious way — is wrong: the
 * Brand and Product labels fade in at rel 0.23 and sit on the same row as the
 * bar, so from then on the extent is the text, not the shape. That mistake put
 * the bulbs up to 78 units too far apart through the middle of the morph.
 */
export const MORPH_STEP = 0.1

export const MORPH_TRACK: readonly (readonly [number, number, number])[] = [
  [120.6, 52.0, 108.2], // 0.0  the Venn
  [116.5, 132.7, 98.7], // 0.1
  [98.6, 218.6, 29.6], // 0.2
  [82.0, 290.5, 5.3], // 0.3
  [71.4, 344.0, 2.5], // 0.4
  [65.5, 382.3, 1.2], // 0.5
  [60.1, 411.5, 1.0], // 0.6
  [53.9, 435.8, 1.0], // 0.7
  [47.4, 453.9, 1.0], // 0.8
  [40.9, 468.0, 1.0], // 0.9
  [33.7, 483.5, 1.0], // 1.0
  [27.9, 494.0, 1.0], // 1.1
  [22.0, 504.0, 1.0], // 1.2
  [17.1, 512.0, 1.0], // 1.3
  [13.2, 517.5, 1.0], // 1.4
  [9.5, 521.5, 0.95], // 1.5
  [4.0, 524.0, 0.9], // 1.6  the end cap
] as const

/** Total length of the measured morph, in seconds. */
export const MORPH_DURATION = (MORPH_TRACK.length - 1) * MORPH_STEP

/**
 * Sample the track at `t` seconds from the morph start.
 *
 * Catmull-Rom rather than linear: the samples are 0.1s apart and straight
 * lines between them put a velocity step at every one, which is visible as a
 * faint stutter on a shape this large.
 */
export function sampleMorph(t: number): Silhouette {
  const last = MORPH_TRACK.length - 1
  const x = Math.min(last, Math.max(0, t / MORPH_STEP))
  const i = Math.min(last - 1, Math.floor(x))
  const f = x - i
  const at = (k: number) => MORPH_TRACK[Math.min(last, Math.max(0, k))]
  const p0 = at(i - 1)
  const p1 = at(i)
  const p2 = at(i + 1)
  const p3 = at(i + 2)
  const spline = (a: number, b: number, c: number, d: number) =>
    b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  return {
    R: spline(p0[0], p1[0], p2[0], p3[0]),
    off: spline(p0[1], p1[1], p2[1], p3[1]),
    neck: Math.max(0.6, spline(p0[2], p1[2], p2[2], p3[2])),
  }
}

/**
 * Entry timeline for the GRAPH, in seconds.
 *
 * Every beat is measured off `animation_match_loop_pack/reference_100ms` and
 * expressed relative to the moment the circles begin to part, which is where
 * the two animations have to agree. Absolute times in the two recordings
 * differ by about half a second because each site triggers at a different
 * scroll position — the pack's README says explicitly not to align on that.
 *
 *   rel      event
 *   -1.55    the Venn is on screen and static
 *    0.00    the circles part; the lens dissolves
 *    0.23    the waist is a hairline; Brand / Product return outside the shape
 *    0.33    the second Mastery Area label fades in above the axis
 *    0.35    the real dotted axis takes over under the silhouette
 *    0.37    icon chips pop in, staggered
 *    0.90    context nodes
 *    1.15    chips expand into pills, staggered
 *    1.60    the silhouette reaches the end caps
 *    2.02    settled
 *
 * The rings are the one deliberate divergence. The reference has none at any
 * point, but this project's resting state does, and the resting state is not
 * up for change. They arrive last and slowly, so they stay out of the morph.
 */
export const ENTRY = {
  /** The Venn fades up as the field arrives. */
  VENN_IN: 0.25,

  /** Then holds, static, for 1.55s — the reference's longest beat. */
  MORPH_AT: 1.8,

  /** Brand / Product fade back in outside the shape. */
  POLES_AT: 2.03,
  POLES: 0.22,
  /** How far the poles ride outward as they arrive, in canvas units. */
  POLES_TRAVEL: 34,

  /** The separate Mastery Area label, above the axis. */
  MASTERY_AT: 2.13,
  MASTERY: 0.24,

  /**
   * The real dotted axis takes over only as the silhouette reaches the caps.
   * It used to arrive at rel 0.35, which put a red dotted line underneath a
   * dark bar that was still 60 units thick — two axes at once, where the
   * reference has one. The bar IS the axis until it hands over.
   */
  AXIS_AT: 3.05,
  AXIS: 0.45,

  /**
   * Icon chips. They start as small dots and grow, which is what the reference
   * does — at rel 0.6 its nodes are still barely 20 units across, less than
   * half their final size. Coming in at 0.7 scale over 0.3s made them
   * full-grown pills while the reference was still showing dots.
   */
  CHIPS_AT: 2.17,
  CHIP: 0.45,
  CHIP_STAGGER: 0.09,
  /** Scale a chip starts at — measured against the reference's early dots. */
  CHIP_FROM: 0.4,

  /** The quieter context nodes. */
  CONTEXT_AT: 2.7,
  CONTEXT: 0.35,
  CONTEXT_STAGGER: 0.05,

  /** Chips expand into pills, staggered. */
  EXPAND_AT: 2.95,
  EXPAND: 0.42,
  EXPAND_STAGGER: 0.09,

  /** The rings come in last, under the finished composition. */
  RINGS_AT: 2.95,
  RINGS: 0.9,

  /** End of the graph entrance. */
  TOTAL: 3.9,
} as const

/** Delay for a node's own reveal step. Derived from tier + order. */
export function delayFor(node: ServiceNode): number {
  return node.tier === 'core'
    ? TIMING.CHIP_BASE + node.order * TIMING.CHIP_STEP
    : TIMING.CONTEXT_BASE + node.order * TIMING.CONTEXT_STEP
}

/** Delay for a core node's pill expansion, which follows its chip. */
export function expandDelayFor(node: ServiceNode): number {
  return TIMING.EXPAND_BASE + node.order * TIMING.EXPAND_STEP
}

/** When the last thing stops moving — drops `will-change` and enables hover. */
export const SETTLE_MS = Math.max(
  TIMING.RING_DELAY + TIMING.RING_SETTLE,
  ...CORE.map((n) => expandDelayFor(n) + TIMING.EXPAND),
  ...CONTEXT.map((n) => delayFor(n) + TIMING.CONTEXT)
)
