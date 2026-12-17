'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import Image from 'next/image'
import { CommunityCta } from '@/components/events/CommunityCta'
import { FeaturedEventCard } from '@/components/events/FeaturedEventCard'
import { RollLabel } from '@/components/events/RollLabel'
import { useDecorParallax } from '@/components/events/useDecorParallax'
import { useEventsEntry } from '@/components/events/useEventsEntry'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import {
  DECOR_LINES,
  DECOR_ORBITS,
  DECOR_SPHERES,
  EVENTS_LABEL,
  EVENTS_STANDFIRST,
} from '@/lib/events'
import { cn } from '@/lib/utils'

/**
 * Homepage — Recent Events / The Community Pulse. Figma `Home Page` (0:81),
 * band y7556–8643:
 *  - panel     `0:140`/`0:141`   — the dark band, with a glow ellipse `0:143`
 *  - header    `0:180`           — label `0:185`, title `0:186`, pill `0:187`
 *  - card      `0:191`           — the notched featured event card
 *  - CTAs      `0:246`           — Join Our Community + Discord
 *
 * ONE continuous dark section. The header, the card and the CTAs are all
 * inside it; there is no white band holding the buttons. Figma is built the
 * same way — the panel runs 200px past the CTA group.
 *
 * The title is Figma's two-tone treatment (`0:186`): "The Community " in a
 * white-to-#777166 gradient and "Pulse" solid white, which is what makes the
 * first line recede and the second land. It wraps after "Community" on
 * desktop because the 779px text box in Figma forces that break at 78px.
 *
 * Sizes are vw-based clamps calibrated to hit the Figma values at its 1280
 * frame and then scale; the file has no tablet or mobile frames.
 */

/** 78px @ 1280 — Figma `0:186`. */
const TITLE_SIZE = 'text-[clamp(2.5rem,6.1vw,4.875rem)]'
/** 20px @ 1280 — Figma `0:185`. */
const LABEL_SIZE = 'text-[clamp(0.875rem,1.5625vw,1.25rem)]'
/** 24px @ 1280 — Figma `0:188`. */
const BUTTON_SIZE = 'text-[clamp(0.9375rem,1.875vw,1.5rem)]'
/** No Figma counterpart. 17px @ 1280, matched to the System paragraph. */
const STANDFIRST_SIZE = 'text-[clamp(0.9375rem,1.33vw,1.0625rem)]'

export function RecentEvents() {
  const rootRef = useRef<HTMLElement>(null)
  /*
   * The trigger is deliberately late.
   *
   * The observer target is a strip at the very top of the section, and the
   * section now rises over a pinned Client Reviews — so that strip crosses
   * into the viewport while the band is still a sliver at the bottom of the
   * screen. Firing there would run the whole 2.4s sequence below the fold and
   * hand the reader a section that had already finished assembling.
   *
   * Shrinking the root's bottom edge by 55% moves the trigger to the point
   * where the strip has climbed into the top 45% of the viewport, i.e. once
   * more than half the section is showing. Off the overlap — below `lg`, where
   * the section simply scrolls up — it reads as the ordinary "the band has
   * arrived" threshold.
   */
  const { ref, isVisible } = useIntersectionObserver<HTMLDivElement>({
    threshold: 0,
    rootMargin: '0px 0px -55% 0px',
  })

  /*
   * Latched, not read live. `freezeOnceVisible` on the shared hook only stops
   * it re-observing — it keeps writing `isVisible`, so scrolling away would
   * rebuild the timeline. Once seen, seen.
   */
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (isVisible) setSeen(true)
  }, [isVisible])

  /*
   * Reduced motion builds no timeline at all — including in loop mode, where
   * an endlessly assembling section would be exactly what the setting exists
   * to prevent. The hidden starting state is written by GSAP and by nothing
   * else, so with no timeline every element is simply at its final state on
   * first paint.
   */
  const reducedMotion = useReducedMotion()

  /*
   * The background leans toward the cursor. Two separate questions, not
   * conflated — the same split Works makes: whether there is a mouse at all,
   * and whether the visitor wants motion. A touch pointer has no hover to
   * parallax from, and reduced motion should not get decorative movement.
   */
  const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
  useDecorParallax({ rootRef, enabled: hasMouse && !reducedMotion })

  useEventsEntry({
    // Hidden from first paint, played once the band is half shown.
    armed: !reducedMotion,
    enabled: seen && !reducedMotion,
    rootRef,
  })

  return (
    <section
      ref={rootRef}
      id="recent-events"
      aria-labelledby="events-heading"
      className={cn(
        // Rides up over the pinned Client Reviews: a higher layer, plus a
        // negative margin into the tail of its track. Reviews holds still
        // behind it for the WHOLE climb, so the two move at different rates.
        // Desktop only, and matched to the track in app/page.tsx.
        'ev-section relative z-40 w-full overflow-hidden lg:-mt-[100svh]',
        // Bottom corners only. The top edge butts against Client Reviews and
        // has to stay square, but the foot of the band now lifts off the
        // ground the footer sits on — and it is this edge that the footer is
        // uncovered from behind.
        'rounded-b-[var(--neuvo-shell-radius)]',
        // One viewport, contents centred in it. `svh` rather than `vh` so a
        // mobile browser's collapsing toolbar cannot crop the CTA group.
        'flex min-h-[100svh] flex-col justify-center',
        'py-[clamp(1.5rem,2.1vw,1.875rem)]'
      )}
    >
      {/* The observer target sits at the top of the section so the sequence
          starts as the band arrives rather than once it is centred. */}
      <div ref={ref} aria-hidden className="absolute inset-x-0 top-0 h-1" />

      {/* Figma builds the panel's depth from a large ellipse inside a mask
          (`0:143`). Two radial gradients carry it with no geometry. */}
      <div aria-hidden className="ev-glow" />
      {/* Sits under the ticket and is what its glass actually blurs — on a
          near-black band there is otherwise nothing to pick up. */}
      <div aria-hidden className="ev-aura" />

      {/*
        Spheres and lines behind the ticket. These exist for the glass: a blur
        over flat near-black looks like a grey rectangle, and it only reads as
        glass once there is structure behind it to smear. Positions are
        hand-authored in lib/events.ts, never generated.

        They drift continuously, which is what makes the ticket read as glass
        rather than as a frosted panel: the blur only announces itself while
        what it is blurring is moving. Each shape carries its own amplitude,
        period and negative delay as custom properties, and the keyframes in
        globals.css do the rest — so the whole field is three CSS animations
        rather than anything on the main thread.

        `--angle` is passed instead of a finished `transform` because the
        keyframes have to rebuild the transform every frame, and a rotation
        set here would be overwritten by them.
      */}
      <div aria-hidden className="ev-decor">
        {/*
          Three depth layers. The pointer offset is written here and NOWHERE
          else: every shape below already owns its own `transform` for its
          drift, its rotation or its orbit, and a second author on that
          property would simply lose to the running animation. See
          useDecorParallax.

          `data-par` is the depth index — 0 barely moves, 2 moves most.
        */}
        <div data-par="0" className="ev-par">
          {DECOR_SPHERES.map((sphere, i) => (
            <span
              key={`s-${i}`}
              className="ev-sphere"
              data-tone={sphere.tone}
              style={
                {
                  left: `${sphere.x}%`,
                  top: `${sphere.y}%`,
                  width: `${sphere.size}%`,
                  opacity: sphere.opacity,
                  '--dx': `${sphere.dx}vw`,
                  '--dy': `${sphere.dy}vw`,
                  '--drift': `${sphere.drift}s`,
                  '--breathe': `${sphere.breathe}s`,
                  '--delay': `${sphere.delay}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>

        <div data-par="1" className="ev-par">
          {/*
          Each line carries a ball that runs its whole length and a light
          streak travelling the same way at a different pace, so the line
          reads as a path with something on it rather than as a static
          hairline. Both loop forever; the periods are co-prime with the
          line's own drift, so a line never has its ball and its streak
          arrive together twice.
        */}
          {DECOR_LINES.map((line, i) => (
            <span
              key={`l-${i}`}
              className="ev-line"
              style={
                {
                  left: `${line.x}%`,
                  top: `${line.y}%`,
                  width: `${line.length}%`,
                  opacity: line.opacity,
                  '--angle': `${line.angle}deg`,
                  '--dx': `${line.dx}vw`,
                  '--dy': `${line.dy}vw`,
                  '--drift': `${line.drift}s`,
                  '--delay': `${line.delay}s`,
                  '--streak-dur': `${line.streakDur}s`,
                  '--streak-delay': `${line.streakDelay}s`,
                } as CSSProperties
              }
            >
              <span className="ev-line-streak" />
              <span
                className="ev-line-ball"
                style={
                  {
                    '--ball': `${line.ballSize}px`,
                    '--ball-dur': `${line.ballDur}s`,
                    '--ball-delay': `${line.ballDelay}s`,
                  } as CSSProperties
                }
              />
            </span>
          ))}
        </div>

        <div data-par="2" className="ev-par">
          {/*
          Balls on circular paths. The wrapper has no size and simply spins;
          the ball rides at `--r` from its centre. One composited `rotate` per
          orbit, exactly periodic, so nothing accumulates over a long session.
        */}
          {DECOR_ORBITS.map((orbit, i) => (
            <span
              key={`o-${i}`}
              className="ev-orbit"
              style={
                {
                  left: `${orbit.cx}%`,
                  top: `${orbit.cy}%`,
                  '--r': `${orbit.radius}vw`,
                  '--dur': `${orbit.dur}s`,
                  '--delay': `${orbit.delay}s`,
                } as CSSProperties
              }
            >
              <span
                className="ev-orbit-ball"
                style={
                  {
                    '--size': `${orbit.size}px`,
                    opacity: orbit.opacity,
                  } as CSSProperties
                }
              />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 px-[5.72vw]">
        {/* Header — Figma `0:180`: the title block and the pill are bottom
            aligned with a 72px gap, which is why the pill sits level with
            "Pulse" rather than with the label. */}
        <div className="ev-head">
          <div className="ev-head-text">
            <p
              data-ev="label"
              className={cn('ev-label font-grotesk', LABEL_SIZE)}
            >
              <SiteText id="c1db127590bf" value={EVENTS_LABEL} source="components/sections/RecentEvents.tsx"/>
            </p>

            <h2
              data-ev="title"
              id="events-heading"
              className={cn(
                'ev-title font-grotesk font-bold',
                TITLE_SIZE,
                'leading-[1.06]'
              )}
            >
              {/* Two spans, two fills — Figma `0:186`. */}
              <span className="ev-title-fade"><SiteText id="282e8c36f16f" value={"The Community"} source="components/sections/RecentEvents.tsx"/></span>
              <br />
              <span className="ev-title-solid"><SiteText id="2e889ba00b65" value={"Pulse"} source="components/sections/RecentEvents.tsx"/></span>
            </h2>
          </div>

          {/*
            Right column: the standfirst sits above the pill, which keeps the
            pill level with "Pulse" as in the reference while filling the void
            that was left of it. Putting the paragraph under the title instead
            would have added a whole band and cost the ticket its height.
          */}
          <div className="ev-head-side">
            <p
              data-ev="standfirst"
              className={cn(
                'ev-standfirst font-grotesk font-light',
                STANDFIRST_SIZE,
              )}
            >
              <SiteText id="aa53e5a8db2d" value={EVENTS_STANDFIRST} source="components/sections/RecentEvents.tsx"/>
            </p>

            {/*
              Figma `0:187` — white pill, 24px black text, and the file's own
              arrow vector rotated to point right, exactly as Figma rotates it.

              The entrance target is the WRAPPER, not the anchor. The anchor
              carries `transition: transform` for its hover lift, and a
              transition on the same element the timeline is writing
              interpolates every frame GSAP sets — the pill arrived late and
              damped. Separate elements, no conflict.
            */}
            <div data-ev="button" className="ev-past-slot">
              <SiteElement component={"a"} cmsId="83e332beaad3" cmsSource="components/sections/RecentEvents.tsx" href="#recent-events" className="ev-past ev-wipe">
                {/* Label AND arrow roll together, so this button matches the
                    CTA pair below rather than rolling only half of itself. */}
                <RollLabel>
                  <span className={cn('font-grotesk', BUTTON_SIZE)}>
                    <SiteText id="1ae0d5abe868" value={"View Past Events"} source="components/sections/RecentEvents.tsx"/></span>
                  <SiteElement component={Image} cmsId="a47d85c856d8" cmsSource="components/sections/RecentEvents.tsx"
                    src="/images/events/arrow.svg"
                    alt=""
                    width={48}
                    height={48}
                    className="ev-past-arrow"
                  />
                </RollLabel>
              </SiteElement>
            </div>
          </div>
        </div>

        <FeaturedEventCard />
        <CommunityCta />
      </div>
    </section>
  )
}

export default RecentEvents
