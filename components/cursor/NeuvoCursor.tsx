'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { SystemCursor } from '@/components/cursor/SystemCursor'
import { ReviewsCursor } from '@/components/cursor/ReviewsCursor'
import { HeroCursor } from '@/components/cursor/HeroCursor'
import { EventsCursor } from '@/components/cursor/EventsCursor'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * The section cursors — one controller, two personalities.
 *
 * Scoped to `#hero`, `#system`, `#client-reviews` and `#recent-events`.
 * Everywhere else the native cursor is untouched — Works owns `WorksCursor`,
 * which this never overlaps.
 *
 * SECTION SCOPING IS THE MODE MACHINE, not four listeners. One `pointermove`
 * hit-tests to a section id and switches `mode`; each personality's geometry,
 * idle motion and per-frame writes are gated behind it, and `write()` touches
 * the layers of the active mode alone. A second global listener per section
 * would be four hit tests where there is one, four sets of state to keep in
 * step, and a visible flash on every crossing as one system tears down while
 * the next builds up. The guarantee that matters — nothing of one section's
 * cursor runs while the pointer is in another — is a property of the gate, and
 * it is verified by measurement rather than assumed.
 *
 * Four personalities, deliberately not variations of one another:
 *
 *   hero     a bold RING + core, stretching with speed   direct
 *   system   two CLOSED dotted rings + axis, 22s         engineered
 *   reviews  paired filled shapes, breathing             human
 *   events   linear timeline + marker + wake             chronological
 *
 * Only the events cursor is light — it is the one on the #050505 band — and
 * only the hero cursor inverts wholesale, over its two dark CTAs. Nothing
 * symmetric appears twice.
 *
 * THE HERO CURSOR IS THE LOUDEST OF THE FOUR, and used to be the quietest. It
 * was a 26px arc stroked at 0.34 alpha with a 3px core, sized to stay
 * subordinate to the Image Trail — which was the right instinct and the wrong
 * result: on the Hero's white ground it could not be found. It is now a 40px
 * ink ring and a 6px core at full weight, and it is the trail that gives way.
 * The separation between them is now RATE rather than size: the core tracks at
 * 0.06s against the trail's 0.1 per-frame lerp, so the cursor still reads as
 * the precise point and the trail as the response.
 *
 * WHAT IS HERO-ONLY, AND HOW THAT IS ENFORCED. The velocity stretch, the CTA
 * label, the button magnet and the click pulse are all reached exclusively
 * through `mode === 'hero'`. The ticker that draws the stretch is ADDED on
 * activation and REMOVED on collapse, so outside the Hero it costs not one
 * frame; `collapseHero` also hands back any magnetised button. No other
 * section's cursor shares a line of it.
 *
 * ONE MOUNT, NO CHURN. Both cursors' markup stays in the DOM for the life of
 * the component and only their visibility and geometry are animated. Mounting
 * and unmounting per section would reset every tween and flash on each
 * crossing. Positions are `set` to the pointer at the moment a cursor
 * activates, so an incoming cursor is already under the pointer and never
 * flies in — which also means the hidden cursor's layers can be left
 * un-written, halving the per-frame work.
 *
 * OWNERSHIP OF PROPERTIES. `activate`/`collapse` animate layer OPACITY and
 * nothing else; `applyXTarget` owns every geometric property and every
 * sub-element opacity. That split is not stylistic — when both wrote `scale`,
 * the activation timeline was created after the target state on a mode change
 * and reverted it a frame later, and `overwrite: 'auto'` could not prevent it
 * because a tween that has not started yet has nothing to overwrite.
 *
 * NO REACT STATE. Every value that changes with the pointer lives in a ref and
 * reaches the DOM through GSAP. This component renders exactly once.
 *
 * ARCHITECTURE OF A LAYER. `.cur-layer` is a zero-size point that GSAP's
 * `quickTo` moves with the pointer via `transform`. Its child is centred with
 * the `translate` property — deliberately NOT `transform` — which leaves the
 * child's own `transform` free for state tweens (offset, scale, rotation).
 * Two authors on one property is the trap that this avoids.
 */

/** Follow latencies. System is tight and mechanical; Reviews trails and flows. */
const FOLLOW = {
  sysCore: { duration: 0.07, ease: 'power3' as const },
  sysMid: { duration: 0.16, ease: 'power3' as const },
  sysOuter: { duration: 0.28, ease: 'power3' as const },
  revFront: { duration: 0.14, ease: 'power2' as const },
  revRear: { duration: 0.4, ease: 'power2' as const },
  /*
   * The events wake. Increasing latency down the trail is the whole effect:
   * the group stretches while travelling and closes at rest, with no authored
   * direction anywhere.
   *
   * Each trailing marker also gets a FAST profile. Compression on a target is
   * a swap between the two — `quickTo`'s duration is fixed once created, and
   * swapping which function is called collapses the wake without any tween of
   * a tween.
   */
  evCore: { duration: 0.09, ease: 'power3' as const },
  evT1: { duration: 0.2, ease: 'power2' as const },
  evT2: { duration: 0.34, ease: 'power2' as const },
  /*
   * The axis rides WITH the marker, not behind it. At 0.42s it lagged 205px
   * behind the core during a fast sweep — measured — and the marker flew off
   * the timeline it is supposed to sit on. The wake is carried by the two
   * trailing dots alone, which is also the more correct reading: the timeline
   * is the stable reference and the marker travels along it.
   */
  evAxis: { duration: 0.11, ease: 'power3' as const },
  evTight: { duration: 0.09, ease: 'power3' as const },
  /*
   * The fastest core on the site, against an Image Trail that runs a 0.1
   * per-frame lerp and a 0.4s tween. The gap is the point: the cursor is the
   * precise point of interaction, the trail is the expressive response.
   */
  heroCore: { duration: 0.06, ease: 'power3' as const },
  /*
   * The RING is nearly four times slower than the core, and that ratio IS the
   * trailing effect: the dot sits on the pointer, the ring catches up. Any
   * closer and the two read as one rigid object rather than as two layers.
   */
  heroRing: { duration: 0.22, ease: 'power3' as const },
}

/** Seconds for one revolution of the System ring. Slow enough to notice only if looked at. */
const RING_PERIOD = 22

/** Maximum magnetic displacement toward an interactive target, in px. */
const PULL_MAX = 5
/** The Hero is the introduction, so its ORDINARY pull is gentler still. */
const HERO_PULL_MAX = 4
/** Its two CTAs are the exception — the brief wants those to be felt. */
const HERO_CTA_PULL = 8
/** Share of the distance to the target's centre, before the clamp. */
const PULL_RATE = 0.18

/* ---- the Hero cursor's own numbers --------------------------------------- */

/**
 * Ring sizes per state, as a multiple of the 40px resting ring:
 *
 *   none   1.00   40px      text   1.30   52px
 *   badge  1.20   48px      link   1.40   56px
 *   cta    2.00   80px
 *
 * Each lands inside the band the brief gives its state. The stroke is
 * `non-scaling`, so the 80px ring is the same hairline as the 40px one rather
 * than a doubled blob.
 */
const HERO_RING_SCALE: Partial<Record<Target, number>> = {
  none: 1,
  text: 1.3,
  badge: 1.2,
  link: 1.4,
  cta: 2,
}

/** The core: gone inside the CTA disc, a little larger over an ordinary link. */
const HERO_DOT_SCALE: Partial<Record<Target, number>> = { cta: 0, link: 1.15 }

/** Pointer speed, px/ms, at which the ring's stretch saturates. */
const HERO_SPEED_FULL = 2.4
/** How far it stretches there — elongation along travel, squash across it. */
const HERO_STRETCH_MAX = 0.34
const HERO_SQUASH = 0.62
/** Per-frame decay of the measured speed, so the ring rounds off at rest. */
const HERO_SPEED_DECAY = 0.86
/** Approach rate of the drawn stretch toward the measured one. */
const HERO_STRETCH_EASE = 0.22
/** Below this per-event distance the angle is not updated — direction is noise. */
const HERO_ANGLE_MIN_DIST = 1.5

/** How far a magnetised Hero button may travel toward the pointer, in px. */
const HERO_BTN_MAX = 5
const HERO_BTN_RATE = 0.24

/*
 * What counts as interactive, semantically. Detection is by role rather than
 * by class so a control added later is picked up without touching this file,
 * and so nothing has to gain an attribute purely to be seen by the cursor.
 */
const INTERACTIVE = 'a[href], button, [role="button"]'

type Mode = 'none' | 'hero' | 'system' | 'reviews' | 'events'
type Target =
  | 'none'
  | 'node'
  | 'card'
  | 'arrow-prev'
  | 'arrow-next'
  | 'dot'
  | 'ticket'
  | 'button'
  | 'link'
  // Hero only. `copy` used to cover the headline and the eyebrow pill with one
  // state; the brief asks them to read differently, so they are now two.
  | 'cta'
  | 'badge'
  | 'text'

export function NeuvoCursor() {
  const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reducedMotion = useReducedMotion()
  const enabled = hasMouse && !reducedMotion

  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!enabled || !root) return

    const q = <T extends Element>(name: string) =>
      root.querySelector(`[data-cur="${name}"]`) as T | null

    const sysOuter = q<HTMLElement>('sys-outer')
    const sysMid = q<HTMLElement>('sys-mid')
    const sysCore = q<HTMLElement>('sys-core')
    const sysDotted = q<SVGCircleElement>('sys-ring-dotted')
    const sysSolid = q<SVGCircleElement>('sys-ring-solid')
    const sysAxis = q<SVGGElement>('sys-axis')
    const sysDot = q<HTMLElement>('sys-dot')
    const revRear = q<HTMLElement>('rev-rear')
    const revFront = q<HTMLElement>('rev-front')
    const revRearShape = q<HTMLElement>('rev-rear-shape')
    const revFrontShape = q<HTMLElement>('rev-front-shape')
    const evAxis = q<HTMLElement>('ev-axis')
    const evT1 = q<HTMLElement>('ev-t1')
    const evT2 = q<HTMLElement>('ev-t2')
    const evCore = q<HTMLElement>('ev-core')
    const evPerf = q<SVGPathElement>('ev-perf')
    const evCoreMark = q<HTMLElement>('ev-core-mark')
    const evT1Dot = q<HTMLElement>('ev-t1-dot')
    const evT2Dot = q<HTMLElement>('ev-t2-dot')
    const heroRing = q<HTMLElement>('hero-ring')
    const heroRingState = q<HTMLElement>('hero-ring-state')
    const heroSkew = q<HTMLElement>('hero-ring-skew')
    const heroHalo = q<SVGCircleElement>('hero-halo')
    const heroLine = q<SVGCircleElement>('hero-line')
    const heroFill = q<SVGCircleElement>('hero-fill')
    const heroLabel = q<HTMLElement>('hero-label')
    const heroCore = q<HTMLElement>('hero-core')
    const heroDot = q<HTMLElement>('hero-dot')

    if (
      !sysOuter || !sysMid || !sysCore || !sysDotted || !sysSolid || !sysAxis ||
      !sysDot || !revRear || !revFront || !revRearShape || !revFrontShape ||
      !evAxis || !evT1 || !evT2 || !evCore || !evPerf || !evCoreMark ||
      !evT1Dot || !evT2Dot || !heroRing || !heroRingState || !heroSkew ||
      !heroHalo || !heroLine || !heroFill || !heroLabel || !heroCore || !heroDot
    ) {
      return
    }

    const sysLayers = [sysOuter, sysMid, sysCore]
    const revLayers = [revRear, revFront]
    const evLayers = [evAxis, evT2, evT1, evCore]
    const heroLayers = [heroRing, heroCore]

    /* ---- resting state ---------------------------------------------------- */

    /*
     * EVERY layer of EVERY personality starts hidden. Listing only some of
     * them is a real bug and it shipped once: the events and hero layers were
     * left at the browser default, so on first paint — before any pointermove
     * has given them a position — both sat visible at translate(0,0) in the
     * top-left corner until a mode change happened to collapse them.
     */
    gsap.set([...sysLayers, ...revLayers, ...evLayers, ...heroLayers], {
      opacity: 0,
    })
    // Sub-elements that their own activation tweens bring up from zero.
    gsap.set([sysOuter, sysMid], { scale: 0.5 })
    gsap.set(sysDot, { scale: 0.4 })
    gsap.set(sysAxis, { scaleX: 0.2 })
    gsap.set(revRearShape, { x: -6, y: -4, scale: 0.86, rotate: 0 })
    gsap.set(revFrontShape, { x: 6, y: 4, scale: 1, rotate: 0 })
    gsap.set(heroRingState, { scale: 0.6 })
    gsap.set(heroSkew, { rotate: 0, scaleX: 1, scaleY: 1 })
    gsap.set(heroFill, { opacity: 0 })
    gsap.set(heroLabel, { opacity: 0, scale: 0.7 })
    gsap.set(heroDot, { scale: 0.4 })
    gsap.set(evAxis, { scaleX: 0.3 })
    gsap.set(evCoreMark, { scaleY: 0.3 })
    gsap.set([evT1Dot, evT2Dot], { scale: 0.4 })

    /* ---- position: one quickTo pair per layer ----------------------------- */

    const move = {
      sysOuterX: gsap.quickTo(sysOuter, 'x', FOLLOW.sysOuter),
      sysOuterY: gsap.quickTo(sysOuter, 'y', FOLLOW.sysOuter),
      sysMidX: gsap.quickTo(sysMid, 'x', FOLLOW.sysMid),
      sysMidY: gsap.quickTo(sysMid, 'y', FOLLOW.sysMid),
      sysCoreX: gsap.quickTo(sysCore, 'x', FOLLOW.sysCore),
      sysCoreY: gsap.quickTo(sysCore, 'y', FOLLOW.sysCore),
      revRearX: gsap.quickTo(revRear, 'x', FOLLOW.revRear),
      revRearY: gsap.quickTo(revRear, 'y', FOLLOW.revRear),
      revFrontX: gsap.quickTo(revFront, 'x', FOLLOW.revFront),
      revFrontY: gsap.quickTo(revFront, 'y', FOLLOW.revFront),
      evCoreX: gsap.quickTo(evCore, 'x', FOLLOW.evCore),
      evCoreY: gsap.quickTo(evCore, 'y', FOLLOW.evCore),
      evAxisX: gsap.quickTo(evAxis, 'x', FOLLOW.evAxis),
      evAxisY: gsap.quickTo(evAxis, 'y', FOLLOW.evAxis),
      // Two profiles per trailing marker; see FOLLOW.evTight.
      evT1SlowX: gsap.quickTo(evT1, 'x', FOLLOW.evT1),
      evT1SlowY: gsap.quickTo(evT1, 'y', FOLLOW.evT1),
      evT1FastX: gsap.quickTo(evT1, 'x', FOLLOW.evTight),
      evT1FastY: gsap.quickTo(evT1, 'y', FOLLOW.evTight),
      evT2SlowX: gsap.quickTo(evT2, 'x', FOLLOW.evT2),
      evT2SlowY: gsap.quickTo(evT2, 'y', FOLLOW.evT2),
      evT2FastX: gsap.quickTo(evT2, 'x', FOLLOW.evTight),
      evT2FastY: gsap.quickTo(evT2, 'y', FOLLOW.evTight),
      heroCoreX: gsap.quickTo(heroCore, 'x', FOLLOW.heroCore),
      heroCoreY: gsap.quickTo(heroCore, 'y', FOLLOW.heroCore),
      heroRingX: gsap.quickTo(heroRing, 'x', FOLLOW.heroRing),
      heroRingY: gsap.quickTo(heroRing, 'y', FOLLOW.heroRing),
    }

    /*
     * The velocity stretch is SET, not tweened. The value reaching these is
     * already smoothed — `stretch` eases toward the measured speed once per
     * frame — so a tween on top would smooth a smooth value and add latency to
     * the one part of the cursor whose job is to feel immediate.
     */
    const setSkewRotate = gsap.quickSetter(heroSkew, 'rotate', 'deg') as (v: number) => void
    const setSkewScaleX = gsap.quickSetter(heroSkew, 'scaleX') as (v: number) => void
    const setSkewScaleY = gsap.quickSetter(heroSkew, 'scaleY') as (v: number) => void

    /* ---- idle motion ------------------------------------------------------ */

    // The ring turns forever. Lock-on eases its timeScale to 0 rather than
    // pausing it, so it slows to a stop instead of stopping.
    const spin = gsap.to(sysDotted, {
      rotate: 360,
      duration: RING_PERIOD,
      repeat: -1,
      ease: 'none',
      transformOrigin: '50% 50%',
    })

    // The pair converges and separates. This is the Reviews personality in one
    // tween — nothing in the System cursor breathes.
    const breathe = gsap.to([revRearShape, revFrontShape], {
      x: (i: number) => (i === 0 ? -4 : 4),
      y: (i: number) => (i === 0 ? -2.5 : 2.5),
      duration: 5.5,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    })
    breathe.pause()

    /* ---- state ------------------------------------------------------------ */

    let mode: Mode = 'none'
    let target: Target = 'none'
    let px = -1
    let py = -1
    // Cached on target change only — never read during a move.
    let pullCx = 0
    let pullCy = 0
    let pullMax = PULL_MAX
    // True while the events wake should track tightly rather than trail.
    let evTightWake = false
    let hiddenOn: Element | null = null

    /* ---- Hero: velocity, label and button magnet -------------------------- */

    // Previous sample, for the velocity stretch. Updated on every move so the
    // first sample after entering the Hero is never a jump from far away.
    let lastX = 0
    let lastY = 0
    let lastT = 0
    let velPrimed = false
    /** Smoothed pointer speed, px/ms. Raised by moves, decayed by the ticker. */
    let heroSpeed = 0
    /** The stretch actually drawn, easing toward what the speed asks for. */
    let heroStretch = 0
    /** Direction of travel, unwrapped so it never takes the long way round. */
    let heroAngle = 0
    /** Copy for the CTA disc, read off the button's own `data-cursor-label`. */
    let heroLabelText = ''
    /**
     * WHICH CTA, not merely that one is under the pointer.
     *
     * The target alone is not enough. Going from one CTA straight to another
     * leaves `target` at `cta` throughout, so nothing keyed on a target CHANGE
     * runs — measured: hovering "Say Hello" after "Start your project now"
     * kept the disc reading START, and the magnet stayed attached to the first
     * button. Keyed on the element, both follow the pointer correctly.
     */
    let heroCtaEl: Element | null = null
    /** The box a magnetised Hero button moves on, and its two writers. */
    let btnEl: HTMLElement | null = null
    let btnMoveX: ((v: number) => void) | null = null
    let btnMoveY: ((v: number) => void) | null = null

    /*
     * The magnet, in one place.
     *
     * The MAGNITUDE is clamped, not each axis: clamping x and y separately
     * lets a diagonal reach max * sqrt(2), which measured 7.06px against a 5px
     * budget the first time this was written. Three copies of that arithmetic
     * is how the mistake survived, so there is now exactly one.
     *
     * It moves the CURSOR toward the target, never the target.
     */
    const magnet = (x: number, y: number): [number, number] => {
      let dx = (pullCx - x) * PULL_RATE
      let dy = (pullCy - y) * PULL_RATE
      const d = Math.hypot(dx, dy)
      if (d > pullMax) {
        const k = pullMax / d
        dx *= k
        dy *= k
      }
      return [x + dx, y + dy]
    }

    /** True for the targets that carry a pull, so `write` stays branch-light. */
    const pulling = () => PULL_FOR[target] !== undefined

    const hideNative = (section: Element | null) => {
      if (hiddenOn === section) return
      hiddenOn?.classList.remove('cursor-hidden')
      section?.classList.add('cursor-hidden')
      hiddenOn = section
    }

    /* ---- Hero: the velocity stretch ---------------------------------------
     *
     * Read on move, drawn on a ticker. It has to be both: the measurement can
     * only happen where there are two pointer positions to compare, and the
     * return to a circle has to keep happening after the moves have STOPPED,
     * which no pointer handler will ever be called to do.
     *
     * The ticker is added on activation and removed on collapse, so outside
     * the Hero this costs exactly nothing — not a frame, not a callback.
     */
    const sampleHeroVelocity = (ts: number) => {
      // Skip the first sample after entering: `lastX/lastY` are wherever the
      // pointer was in the previous section, and that distance is not a speed.
      if (!velPrimed) {
        velPrimed = true
        return
      }
      const dx = px - lastX
      const dy = py - lastY
      const dist = Math.hypot(dx, dy)
      /*
       * Floor the interval. Coalesced pointer events can report sub-millisecond
       * gaps, and dividing by those yields speeds that saturate the stretch
       * from a single twitch of the wrist.
       */
      const dt = Math.max(8, ts - lastT)
      heroSpeed = Math.max(heroSpeed, dist / dt)

      if (dist > HERO_ANGLE_MIN_DIST) {
        const raw = (Math.atan2(dy, dx) * 180) / Math.PI
        /*
         * An ellipse is symmetric under a half turn, so every direction has two
         * equally correct angles. Taking the one NEAREST the angle already
         * drawn removes the wrap entirely — without it the ring spins a visible
         * half turn every time the pointer crosses straight up or straight
         * left, which is the one artefact this effect must not have.
         */
        let a = raw
        while (a - heroAngle > 90) a -= 180
        while (a - heroAngle < -90) a += 180
        heroAngle = a
      }
    }

    const heroTick = () => {
      heroSpeed *= HERO_SPEED_DECAY
      const want = Math.min(1, heroSpeed / HERO_SPEED_FULL) * HERO_STRETCH_MAX
      heroStretch += (want - heroStretch) * HERO_STRETCH_EASE
      if (heroStretch < 0.0008 && want < 0.0008) heroStretch = 0
      setSkewRotate(heroAngle)
      setSkewScaleX(1 + heroStretch)
      setSkewScaleY(1 - heroStretch * HERO_SQUASH)
    }

    let heroTicking = false
    const startHeroTick = () => {
      if (heroTicking) return
      gsap.ticker.add(heroTick)
      heroTicking = true
    }
    const stopHeroTick = () => {
      if (!heroTicking) return
      gsap.ticker.remove(heroTick)
      heroTicking = false
    }

    /* ---- Hero: the button magnet ------------------------------------------ */

    /*
     * WHICH BOX MOVES — and it is not always the one that was hit.
     *
     * The main CTA is a `motion.a` whose transform belongs to its entrance
     * animation; writing to it would fight Motion frame for frame, which is
     * exactly why its hover already lives on the painted `.hv` span inside it.
     * So: the span. "Say Hello" carries `.hv` itself and is its own answer.
     */
    const magnetBoxFor = (hit: Element): HTMLElement =>
      (hit.closest('.hv') ?? hit.querySelector('.hv') ?? hit) as HTMLElement

    const releaseHeroButton = () => {
      const el = btnEl
      if (!el) return
      btnEl = null
      btnMoveX = null
      btnMoveY = null
      // `auto` IS what is wanted here: it kills the two quickTos so nothing
      // keeps writing to the button once it has been let go.
      gsap.to(el, {
        x: 0, y: 0, scale: 1,
        duration: 0.45, ease: 'power3.out', overwrite: 'auto',
      })
    }

    const captureHeroButton = (hit: Element) => {
      const el = magnetBoxFor(hit)
      if (el === btnEl) return
      releaseHeroButton()
      btnEl = el
      btnMoveX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' })
      btnMoveY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' })
      /*
       * `overwrite: false`, deliberately. `auto` would kill the two quickTos
       * created a line above — they write x and y of the same transform — and
       * the button would scale but never move.
       */
      gsap.to(el, { scale: 1.03, duration: 0.4, ease: 'power3.out', overwrite: false })
    }

    /* ---- activation ------------------------------------------------------- */

    const activateSystem = () => {
      // Under the pointer before it is visible, so it assembles in place.
      gsap.set(sysLayers, { x: px, y: py })
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(sysMid, { opacity: 1, duration: 0.3, ease: 'power3.out' }, 0)
        .to(sysOuter, { opacity: 1, duration: 0.34, ease: 'power3.out' }, 0.06)
        .to(sysCore, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.12)
      gsap.to(spin, { timeScale: 1, duration: 0.4, ease: 'power2.out', overwrite: 'auto' })
    }

    const collapseSystem = () => {
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(sysCore, { opacity: 0, duration: 0.14, ease: 'power2.in' }, 0)
        .to(sysOuter, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.02)
        .to(sysMid, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.04)
      gsap.to(sysDot, { scale: 0.4, duration: 0.18, ease: 'power2.in', overwrite: 'auto' })
      gsap.to(sysAxis, { scaleX: 0.2, duration: 0.18, ease: 'power2.in', overwrite: 'auto' })
      gsap.to([sysOuter, sysMid], { scale: 0.5, duration: 0.2, ease: 'power2.in', overwrite: 'auto', delay: 0.02 })
    }

    const activateReviews = () => {
      gsap.set(revLayers, { x: px, y: py })
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(revRear, { opacity: 1, duration: 0.42, ease: 'power2.out' }, 0)
        .to(revFront, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0.05)
      breathe.play()
    }

    const collapseReviews = () => {
      breathe.pause()
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(revFront, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0)
        .to(revRear, { opacity: 0, duration: 0.26, ease: 'power2.in' }, 0.03)
    }

    // Opacity only. Geometry belongs to applyHeroTarget, which runs alongside
    // this and eases the ring up from its collapsed scale.
    const activateHero = () => {
      gsap.set(heroLayers, { x: px, y: py })
      // Enter as a circle, whatever the previous exit was doing.
      heroSpeed = 0
      heroStretch = 0
      velPrimed = false
      setSkewScaleX(1)
      setSkewScaleY(1)
      startHeroTick()
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(heroRing, { opacity: 1, duration: 0.34, ease: 'power3.out' }, 0)
        .to(heroCore, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.06)
    }

    const collapseHero = () => {
      // Everything Hero-specific stops here: the ticker is unhooked and any
      // magnetised button is handed back. Nothing of this cursor survives the
      // boundary, which is the point of the whole exercise.
      stopHeroTick()
      heroCtaEl = null
      releaseHeroButton()
      heroSpeed = 0
      heroStretch = 0
      setSkewScaleX(1)
      setSkewScaleY(1)
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(heroCore, { opacity: 0, duration: 0.16, ease: 'power2.in' }, 0)
        .to(heroRing, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.04)
      // Geometry back to its collapsed values so the next entry assembles.
      gsap.to(heroRingState, { scale: 0.6, duration: 0.2, ease: 'power2.in', overwrite: 'auto', delay: 0.04 })
      gsap.to(heroDot, { scale: 0.4, duration: 0.18, ease: 'power2.in', overwrite: 'auto' })
      gsap.to([heroFill, heroLabel], { opacity: 0, duration: 0.16, ease: 'power2.in', overwrite: 'auto' })
    }

    /*
     * The click response: 100 -> 85 -> 105 -> 100, in 390ms all told.
     *
     * It reads the CURRENT state for its base rather than assuming the resting
     * size, so a click on the CTA settles back to the 80px disc and not to the
     * 40px ring. If the target changes mid-pulse, applyHeroTarget overwrites
     * this and wins — which is the correct outcome.
     */
    const pulseHero = () => {
      const ring = HERO_RING_SCALE[target] ?? 1
      const dot = HERO_DOT_SCALE[target] ?? 1
      gsap
        .timeline({ defaults: { overwrite: 'auto', ease: 'power2.out' } })
        .to(heroRingState, { scale: ring * 0.85, duration: 0.09 }, 0)
        .to(heroDot, { scale: dot * 0.85, duration: 0.09 }, 0)
        .to(heroRingState, { scale: ring * 1.05, duration: 0.12 }, 0.09)
        .to(heroDot, { scale: dot * 1.05, duration: 0.12 }, 0.09)
        .to(heroRingState, { scale: ring, duration: 0.18 }, 0.21)
        .to(heroDot, { scale: dot, duration: 0.18 }, 0.21)
    }

    const applyHeroTarget = (next: Target) => {
      const onCta = next === 'cta'
      // The text itself is written where the button is identified, so that a
      // CTA-to-CTA move updates it even though this never runs.
      const showLabel = onCta && heroLabelText.length > 0

      /*
       * The ring GROWS through every state, where the old arc contracted.
       * Contraction was the right idea for a 26px hairline that had to read as
       * focusing; for a 40px ring on white it just made the cursor smaller at
       * exactly the moment it had most to say.
       */
      gsap.to(heroRingState, {
        scale: HERO_RING_SCALE[next] ?? 1,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      // The core disappears INTO the CTA disc rather than sitting on top of it.
      gsap.to(heroDot, {
        scale: HERO_DOT_SCALE[next] ?? 1,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(heroFill, {
        opacity: onCta ? 1 : 0,
        duration: onCta ? 0.34 : 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      })
      // Late, so the disc is already there to hold it.
      gsap.to(heroLabel, {
        opacity: showLabel ? 1 : 0,
        scale: showLabel ? 1 : 0.7,
        duration: showLabel ? 0.32 : 0.16,
        ease: 'power3.out',
        overwrite: 'auto',
        delay: showLabel ? 0.06 : 0,
      })
      /*
       * NOTE what is absent: nothing here touches the ring's stroke opacity.
       * Every other cursor on the site dims and lifts its line to express
       * state; this one holds full weight in all five, because the brief's
       * first requirement is that it never becomes hard to see.
       */
    }

    const activateEvents = () => {
      gsap.set(evLayers, { x: px, y: py })
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        // The axis fades first: the timeline exists, then the marker lands on
        // it, then the wake catches up behind. Geometry is the target's.
        .to(evAxis, { opacity: 1, duration: 0.34, ease: 'power3.out' }, 0)
        .to(evCore, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.08)
        .to(evT1, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0.14)
        .to(evT2, { opacity: 1, duration: 0.26, ease: 'power2.out' }, 0.2)
      gsap.to(evCoreMark, { scaleY: 1, duration: 0.28, ease: 'power3.out', overwrite: 'auto', delay: 0.08 })
    }

    const collapseEvents = () => {
      evTightWake = false
      gsap.timeline({ defaults: { overwrite: 'auto' } })
        // Out in the order it came in: the wake goes, then the marker, then
        // the timeline itself.
        .to(evT2, { opacity: 0, duration: 0.16, ease: 'power2.in' }, 0)
        .to(evT1, { opacity: 0, duration: 0.16, ease: 'power2.in' }, 0.03)
        .to(evCore, { opacity: 0, duration: 0.16, ease: 'power2.in' }, 0.06)
        .to(evAxis, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.08)
      gsap.to([evT1Dot, evT2Dot], { scale: 0.4, duration: 0.18, ease: 'power2.in', overwrite: 'auto' })
      gsap.to(evCoreMark, { scaleY: 0.3, duration: 0.18, ease: 'power2.in', overwrite: 'auto', delay: 0.06 })
      gsap.to(evAxis, { scaleX: 0.3, duration: 0.2, ease: 'power2.in', overwrite: 'auto', delay: 0.08 })
    }

    const applyEventsTarget = (next: Target) => {
      const onTicket = next === 'ticket'
      const onButton = next === 'button'
      // Both targets collapse the wake — the difference is what the timeline
      // does about it.
      evTightWake = onTicket || onButton

      gsap.to([evT1Dot, evT2Dot], {
        // Discovery: the trail compresses to two small points at the marker.
        scale: evTightWake ? 0.62 : 1,
        duration: 0.4,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(evT1Dot, { opacity: onTicket ? 1 : 0.85, duration: 0.3, overwrite: 'auto' })
      gsap.to(evAxis, {
        // On the ticket the timeline contracts around the found moment; on a
        // button it levels and shortens harder, which is what makes it read as
        // aiming rather than browsing.
        scaleX: onTicket ? 0.72 : onButton ? 0.58 : 1,
        rotate: 0,
        duration: 0.4,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(evPerf, {
        opacity: onTicket ? 1 : onButton ? 0.8 : 0.62,
        duration: 0.34,
        overwrite: 'auto',
      })
      gsap.to(evCoreMark, {
        scaleY: onTicket ? 1.18 : 1,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }

    /* ---- target states ---------------------------------------------------- */

    const applySystemTarget = (next: Target) => {
      const onNode = next === 'node'
      const onButton = next === 'button'
      /*
       * Both are lock-ons; they differ in who is meant to be looked at.
       *
       * Over a NODE the cursor recedes — that pill runs the richest
       * interaction on the site (fanned cards, sliding label, arriving arrow)
       * and the cursor must not compete with it.
       *
       * Over a BUTTON the cursor is the thing confirming the target, so it
       * holds full weight and the core grows instead of shrinking.
       */
      const lock = onNode || onButton
      // Lock-on makes it QUIETER and more exact, never bigger — the pill's own
      // interaction is the dominant one and the cursor must not compete.
      gsap.to(spin, {
        timeScale: lock ? 0 : 1,
        duration: lock ? 0.55 : 0.4,
        ease: lock ? 'power2.out' : 'power2.inOut',
        overwrite: 'auto',
      })
      gsap.to(sysDotted, { opacity: lock ? 0 : 1, duration: 0.3, overwrite: 'auto' })
      gsap.to(sysSolid, { opacity: lock ? 1 : 0, duration: 0.3, overwrite: 'auto' })
      gsap.to([sysOuter, sysMid], {
        scale: onButton ? 0.84 : onNode ? 0.88 : 1,
        duration: 0.26,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(sysAxis, {
        // Shorter over a button than over a node: more precise still.
        scaleX: onButton ? 0.48 : onNode ? 0.6 : 1,
        rotate: 0,
        duration: 0.26,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      gsap.to(sysDot, {
        scale: onButton ? 1.3 : onNode ? 0.7 : 1,
        duration: 0.26,
        ease: 'power3.out',
        overwrite: 'auto',
      })
      /*
       * The node dim is applied to the DRAWING, not to the layers. Layer
       * opacity is the activation's, and dimming there would be undone by the
       * fade-in when the pointer enters the section directly onto a node.
       */
      gsap.to([sysAxis, sysDot], {
        opacity: onNode ? 0.55 : 1,
        duration: 0.26,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const applyReviewsTarget = (next: Target) => {
      const arrow = next === 'arrow-prev' || next === 'arrow-next'
      const dir = next === 'arrow-prev' ? -1 : 1

      if (next === 'link') {
        /*
         * Tighter than the card convergence: a control is a smaller, more
         * definite target than someone's account of their experience. Still
         * soft, still unrotated — the personality does not change.
         */
        breathe.pause()
        gsap.to(revRearShape, {
          x: -0.75, y: -0.5, scale: 0.96, rotate: 0,
          duration: 0.28, ease: 'power2.out', overwrite: 'auto',
        })
        gsap.to(revFrontShape, {
          x: 0.75, y: 0.5, scale: 1.02, rotate: 0,
          duration: 0.24, ease: 'power2.out', overwrite: 'auto',
        })
        root.dataset.curRev = 'card'
      } else if (next === 'card') {
        // The two perspectives meet: they slide into near-alignment, overlap,
        // and the rear one's rotation settles out.
        breathe.pause()
        gsap.to(revRearShape, {
          x: -1.5, y: -1, scale: 0.94, rotate: 0,
          duration: 0.46, ease: 'power3.out', overwrite: 'auto',
          startAt: { rotate: -5 },
        })
        gsap.to(revFrontShape, {
          x: 1.5, y: 1, scale: 1.04, rotate: 0,
          duration: 0.42, ease: 'power3.out', overwrite: 'auto',
        })
        gsap.to(revFrontShape, { opacity: 1, duration: 0.3, overwrite: 'auto' })
        gsap.to(revRearShape, { opacity: 1, duration: 0.3, overwrite: 'auto' })
        root.dataset.curRev = 'card'
      } else if (arrow) {
        // Directional: the rear shape leaves along the arrow's own axis and
        // the pair levels off.
        breathe.pause()
        gsap.to(revRearShape, {
          x: dir * 13, y: 0, scale: 0.8, rotate: 0,
          duration: 0.4, ease: 'power2.out', overwrite: 'auto',
        })
        gsap.to(revFrontShape, {
          x: 0, y: 0, scale: 1, rotate: 0,
          duration: 0.34, ease: 'power2.out', overwrite: 'auto',
        })
        root.dataset.curRev = 'arrow'
      } else if (next === 'dot') {
        // Minimal: it just tightens. These are 9px controls.
        breathe.pause()
        gsap.to(revRearShape, { x: -3, y: -2, scale: 0.9, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
        gsap.to(revFrontShape, { x: 3, y: 2, scale: 0.9, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
        root.dataset.curRev = 'dot'
      } else {
        gsap.to(revRearShape, {
          x: -6, y: -4, scale: 0.86, rotate: 0,
          duration: 0.42, ease: 'power2.out', overwrite: 'auto',
          onComplete: () => { if (mode === 'reviews' && target === 'none') breathe.play() },
        })
        gsap.to(revFrontShape, {
          x: 6, y: 4, scale: 1, rotate: 0,
          duration: 0.38, ease: 'power2.out', overwrite: 'auto',
        })
        delete root.dataset.curRev
      }
    }

    /* ---- resolution ------------------------------------------------------- */

    /*
     * Surfaces dark enough that an ink cursor disappears into them. Both
     * sections are white grounds, but each has real dark areas inside it: the
     * System Venn is filled #434343 / #242424, the active review portrait is a
     * dark photograph, and a hovered review arrow fills with ink from its own
     * hover. The cursor keeps its identity and only swaps its tone.
     */
    const DARK_GROUND = '.system-venn-shape, .review-card--active, .review-arrow'

    /*
     * Recent Events runs the other way round: the band is #050505, so the
     * cursor is light by default and only goes ink over the light shapes
     * inside it — the two CTAs fill white on hover (that fill is why the
     * cursor is there at all), and the QR caption is a white pill.
     *
     * `.ev-past` is deliberately absent: it is a white pill that inverts to
     * black on hover, so by the time the cursor is on it the ground is dark
     * again and the section default is already correct.
     */
    const EVENTS_LIGHT_GROUND = '.ev-cta-primary, .ev-cta-discord, .ev-qr-caption'

    /*
     * The Hero is white except for its two CTAs, and BOTH are dark for the
     * whole of their hover: the main one is black filling to red, "Say Hello"
     * is red filling to black. So the swap is stable — there is no moment
     * where the ground passes through white and the cursor would flicker.
     *
     * The Image Trail's tiles are dark too and are deliberately NOT listed:
     * the whole trail layer is `pointer-events: none`, so a hit test can never
     * return one and no amount of listing would help. The ring's white halo is
     * what covers that case.
     */
    const HERO_DARK_GROUND = '.hv, .hv-host'

    /*
     * INTERACTION PRIORITY, declared once per section and walked in order —
     * first match wins.
     *
     * The specific controls come first because they carry the richer,
     * personality-specific states; `INTERACTIVE` is the semantic fallback
     * beneath them. Card entries come LAST, which is what makes a link inside
     * a card resolve to the link.
     *
     * That ordering is not cosmetic. The events email is an `a[href]` sitting
     * inside `.ev-card`, and with `.ev-card` checked first it resolved to the
     * ticket state — the parent overriding a real link. The table makes the
     * rule structural instead of incidental.
     */
    const PRIORITY: Record<string, ReadonlyArray<readonly [string, Target]>> = {
      hero: [
        /*
         * The two CTAs come first and get their own state. The main one paints
         * on a span carrying `.hv` inside an anchor carrying `.hv-host`, so
         * either can be the hit target depending on where in the button the
         * pointer sits; "Say Hello" carries `.hv` directly.
         */
        ['.hv, .hv-host', 'cta'],
        // Everything else interactive — the logo today, whatever is added
        // tomorrow. Semantic, so nothing has to be tagged to be seen.
        [INTERACTIVE, 'link'],
        // The eyebrow pill reads lighter than the headline, so it is its own
        // state rather than sharing one with the copy as it used to.
        ['.hero-badge', 'badge'],
        ['h1', 'text'],
      ],
      system: [
        // Latent: the System section has no interactive elements today. The
        // entry exists so the chain is correct the moment one appears.
        [INTERACTIVE, 'button'],
        ['.system-node[data-tier="core"]', 'node'],
      ],
      reviews: [
        ['.review-arrow', 'arrow-next'],
        ['.review-dot', 'dot'],
        [INTERACTIVE, 'link'],
        ['.review-card', 'card'],
      ],
      events: [
        ['.ev-wipe', 'button'],
        [INTERACTIVE, 'button'],
        ['.ev-card', 'ticket'],
      ],
    }

    /** Targets that get a magnetic pull, and how far each may travel. */
    const PULL_FOR: Partial<Record<Target, number>> = {
      link: PULL_MAX,
      button: PULL_MAX,
      'arrow-prev': PULL_MAX,
      'arrow-next': PULL_MAX,
      // The Hero CTAs are the strongest pull on the site, and the only place
      // where the TARGET moves as well as the cursor. `badge` and `text` are
      // absent on purpose — the brief asks for no magnet on either.
      cta: HERO_CTA_PULL,
    }

    const resolve = (el: Element | null) => {
      const section =
        el?.closest?.('#hero, #system, #client-reviews, #recent-events') ?? null
      const nextMode: Mode = !section
        ? 'none'
        : section.id === 'hero'
          ? 'hero'
          : section.id === 'system'
            ? 'system'
            : section.id === 'client-reviews'
              ? 'reviews'
              : 'events'

      /*
       * One walk of the table, and ONE place that reads a rect — here, and only
       * for the targets that carry a pull.
       *
       * It is re-read per move rather than cached at the target change,
       * because the centre genuinely moves: the page scrolls under a still
       * pointer, and a magnetised Hero button is itself being translated
       * toward the cursor while this runs. A cached centre would leave the
       * magnet pulling toward where the button used to be.
       */
      let nextTarget: Target = 'none'
      let hit: Element | null = null
      for (const [selector, candidate] of PRIORITY[nextMode] ?? []) {
        const found = el?.closest?.(selector) ?? null
        if (!found) continue
        nextTarget = candidate
        hit = found
        break
      }

      // The arrows are the one target whose state depends on WHICH control it
      // is, taken from the button's own accessible name rather than a new
      // attribute.
      if (nextTarget === 'arrow-next' && hit) {
        nextTarget = /previous/i.test(hit.getAttribute('aria-label') ?? '')
          ? 'arrow-prev'
          : 'arrow-next'
      }

      /*
       * The CTA label is COPY, and copy cannot be derived from the DOM — the
       * button says so itself, via `data-cursor-label`. Keyed on the BUTTON,
       * so moving between the two CTAs re-reads it; guarded on identity, so an
       * ordinary move over one button touches no attribute and no rect.
       */
      if (nextMode === 'hero' && nextTarget === 'cta' && hit !== heroCtaEl) {
        heroCtaEl = hit
        const src = hit?.closest?.('[data-cursor-label]') as HTMLElement | null
        heroLabelText = src?.dataset.cursorLabel ?? ''
        heroLabel.textContent = heroLabelText
        if (hit) captureHeroButton(hit)
      }

      if (hit && PULL_FOR[nextTarget] !== undefined) {
        const r = hit.getBoundingClientRect()
        pullCx = r.left + r.width / 2
        pullCy = r.top + r.height / 2
        pullMax = PULL_FOR[nextTarget] as number
        // The Hero pulls more gently than the rest — it is the introduction —
        // except on its CTAs, where PULL_FOR already holds the larger number.
        if (nextMode === 'hero' && nextTarget !== 'cta') pullMax = HERO_PULL_MAX
      }

      if (nextMode !== mode) {
        if (mode === 'hero') collapseHero()
        if (mode === 'system') collapseSystem()
        if (mode === 'reviews') collapseReviews()
        if (mode === 'events') collapseEvents()
        mode = nextMode
        target = 'none'
        if (mode === 'hero') { applyHeroTarget('none'); activateHero() }
        if (mode === 'system') { applySystemTarget('none'); activateSystem() }
        if (mode === 'reviews') { applyReviewsTarget('none'); activateReviews() }
        if (mode === 'events') { applyEventsTarget('none'); activateEvents() }
        hideNative(mode === 'none' ? null : section)
        root.dataset.curMode = mode
      }

      if (nextTarget !== target) {
        target = nextTarget
        if (mode === 'hero') {
          // Capture is handled above, keyed on the button itself. This is the
          // other half: leaving the CTA state lets the button go.
          if (target !== 'cta') {
            heroCtaEl = null
            releaseHeroButton()
          }
          applyHeroTarget(target)
        }
        if (mode === 'system') applySystemTarget(target)
        if (mode === 'reviews') applyReviewsTarget(target)
        if (mode === 'events') applyEventsTarget(target)
      }

      // Tone is a class swap, not a tween: it has to be right on the frame the
      // cursor crosses onto the shape, and CSS transitions the colours.
      const dark =
        mode === 'events'
          ? !el?.closest?.(EVENTS_LIGHT_GROUND)
          : mode === 'hero'
            ? !!el?.closest?.(HERO_DARK_GROUND)
            : mode !== 'none' && !!el?.closest?.(DARK_GROUND)
      const tone = dark ? 'dark' : 'light'
      if (root.dataset.curTone !== tone) root.dataset.curTone = tone
    }

    /* ---- listeners -------------------------------------------------------- */

    const write = () => {
      if (mode === 'hero') {
        const [x, y] = pulling() ? magnet(px, py) : [px, py]
        move.heroCoreX(x); move.heroCoreY(y)
        move.heroRingX(x); move.heroRingY(y)
        /*
         * And the button comes the other way, off the same centre the cursor's
         * own magnet uses — so this reads no rects of its own.
         *
         * That centre includes the offset already applied, which makes this a
         * feedback loop, and it is worth being explicit that it CONVERGES
         * rather than oscillates. With rest centre C and offset o, each frame
         * asks for o' = (p - C - o) * RATE, whose fixed point is
         * o = (p - C) * RATE / (1 + RATE) — a little gentler than the nominal
         * rate, and stable. The measured travel is what the clamp below caps.
         */
        if (btnMoveX && btnMoveY) {
          let dx = (px - pullCx) * HERO_BTN_RATE
          let dy = (py - pullCy) * HERO_BTN_RATE
          const d = Math.hypot(dx, dy)
          if (d > HERO_BTN_MAX) {
            const k = HERO_BTN_MAX / d
            dx *= k
            dy *= k
          }
          btnMoveX(dx)
          btnMoveY(dy)
        }
      } else if (mode === 'system') {
        const [x, y] = pulling() ? magnet(px, py) : [px, py]
        move.sysOuterX(x); move.sysOuterY(y)
        move.sysMidX(x); move.sysMidY(y)
        move.sysCoreX(x); move.sysCoreY(y)
      } else if (mode === 'reviews') {
        const [x, y] = pulling() ? magnet(px, py) : [px, py]
        move.revRearX(x); move.revRearY(y)
        move.revFrontX(x); move.revFrontY(y)
      } else if (mode === 'events') {
        const [x, y] = pulling() ? magnet(px, py) : [px, py]
        move.evCoreX(x); move.evCoreY(y)
        move.evAxisX(x); move.evAxisY(y)
        if (evTightWake) {
          move.evT1FastX(x); move.evT1FastY(y)
          move.evT2FastX(x); move.evT2FastY(y)
        } else {
          move.evT1SlowX(x); move.evT1SlowY(y)
          move.evT2SlowX(x); move.evT2SlowY(y)
        }
      }
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      px = event.clientX
      py = event.clientY
      resolve(event.target as Element | null)
      // Hero only, and after `resolve` so `mode` is already this frame's.
      if (mode === 'hero') sampleHeroVelocity(event.timeStamp)
      lastX = px
      lastY = py
      lastT = event.timeStamp
      write()
    }

    // The click response. Guarded on Hero mode, so a click anywhere else on
    // the site reaches none of this.
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || mode !== 'hero') return
      pulseHero()
    }

    // Boundaries move under a stationary pointer while Lenis scrolls, so the
    // state is re-resolved from the last known position. rAF-throttled, and
    // the hit test only runs on frames where a scroll actually happened.
    let scrollRaf = 0
    const onScroll = () => {
      if (scrollRaf || px < 0) return
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0
        resolve(document.elementFromPoint(px, py))
        write()
      })
    }

    const onLeaveWindow = () => {
      if (mode === 'hero') collapseHero()
      if (mode === 'system') collapseSystem()
      if (mode === 'reviews') collapseReviews()
      if (mode === 'events') collapseEvents()
      mode = 'none'
      target = 'none'
      hideNative(null)
      root.dataset.curMode = 'none'
    }

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) onLeaveWindow()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('blur', onLeaveWindow)
    document.addEventListener('pointerout', onPointerOut)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('blur', onLeaveWindow)
      document.removeEventListener('pointerout', onPointerOut)
      if (scrollRaf) cancelAnimationFrame(scrollRaf)
      stopHeroTick()
      // A button left mid-magnet would keep its offset forever.
      releaseHeroButton()
      spin.kill()
      breathe.kill()
      gsap.killTweensOf([
        ...sysLayers, ...revLayers, ...evLayers, ...heroLayers,
        sysDotted, sysSolid, sysAxis, sysDot, revRearShape, revFrontShape,
        evPerf, evCoreMark, evT1Dot, evT2Dot,
        heroRingState, heroSkew, heroHalo, heroLine, heroFill, heroLabel, heroDot,
      ])
      // Never leave a section without its cursor.
      hiddenOn?.classList.remove('cursor-hidden')
    }
  }, [enabled])

  // Touch pointers and reduced motion get nothing at all: no DOM, no
  // listeners, and the native cursor is never taken away.
  if (!enabled) return null

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="cur-root"
      data-cur-mode="none"
      data-cur-tone="light"
    >
      <HeroCursor />
      <SystemCursor />
      <ReviewsCursor />
      <EventsCursor />
    </div>
  )
}

export default NeuvoCursor
