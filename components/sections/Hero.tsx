'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useMotionValue, useSpring, useTransform, type Variants } from 'motion/react'
import { HeroImageTrail } from '@/components/hero/HeroImageTrail'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE_OUT } from '@/lib/motion'
import { cn } from '@/lib/utils'

/**
 * Homepage — Hero. Figma `Home Page` (0:81), band y 0–878:
 *  - dot-grid backdrop      `Mask group` 0:82
 *  - top bar                `Frame 222`  0:155  (logo + Say Hello)
 *  - copy block             `Frame 169`  0:144  (pill + headline + CTA)
 *
 * The right-edge menu tab that Figma draws here lives in `MenuTab`, rendered
 * globally by `NavOverlay` so it can invert into the close state.
 *
 * Sizes are vw-based clamps calibrated to hit the Figma values exactly at a
 * 1280px viewport, then scale down — the file has no tablet or mobile frames.
 */

/** 92.2px @ 1280 — scaled up from Figma's 82.477px at the client's request. */
const HEADLINE_SIZE = 'text-[clamp(2.75rem,7.2vw,5.7625rem)]'
/** 30px @ 1280 — up from Figma's 27.492px. */
const LABEL_SIZE = 'text-[clamp(1rem,2.34vw,1.875rem)]'
/** 22px @ 1280 — up from Figma's 20px. */
const NAV_LABEL_SIZE = 'text-[clamp(0.875rem,1.72vw,1.375rem)]'
/** 98.392px @ 1280 */
const BAR_INSET = 'px-[clamp(1.25rem,7.687vw,6.1495rem)]'

const HEADLINE = ['We', 'Design', 'What', 'Hasn’t', 'been', 'Seen']

export function Hero() {
  const reducedMotion = useReducedMotion()
  // Pointer source for the Image Trail layer; see HeroImageTrail. Nothing else
  // reads it, and it changes no styling or behaviour here.
  const sectionRef = useRef<HTMLElement>(null)

  // Decorative parallax: the dot field leans a few pixels toward the pointer.
  // Springs so it keeps velocity through direction changes.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const driftX = useSpring(pointerX, { stiffness: 60, damping: 20, mass: 0.6 })
  const driftY = useSpring(pointerY, { stiffness: 60, damping: 20, mass: 0.6 })
  const drift = useTransform(
    [driftX, driftY],
    ([x, y]: number[]) => `translate3d(${x}px, ${y}px, 0)`
  )

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const { width, height } = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX / width - 0.5) * 24)
    pointerY.set((event.clientY / height - 0.5) * 24)
  }

  const rise: Variants = {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translateY(1.25rem)' },
    visible: (i: number = 0) => ({
      opacity: 1,
      transform: 'translateY(0rem)',
      transition: {
        duration: reducedMotion ? 0.3 : 0.7,
        delay: reducedMotion ? 0 : i,
        ease: EASE_OUT,
      },
    }),
  }

  // Headline words rise out of their own masks, the same language the loading
  // screen uses for the wordmark.
  const word: Variants = reducedMotion
    ? {
        hidden: { opacity: 0 },
        visible: (i: number) => ({
          opacity: 1,
          transition: { duration: 0.3, delay: i * 0.03 },
        }),
      }
    : {
        hidden: { transform: 'translateY(105%)' },
        visible: (i: number) => ({
          transform: 'translateY(0%)',
          transition: { duration: 0.85, delay: 0.15 + i * 0.06, ease: EASE_OUT },
        }),
      }

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative w-full overflow-hidden bg-white"
      aria-label="Neuvo — we design what hasn't been seen"
    >
      {/* Dot-grid backdrop (0:82). The layer carries Figma's 1303x964 box so
          the radial mask keeps its proportions instead of stretching with the
          viewport; the inner element takes the pointer drift. */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute left-1/2 top-[44%] z-0',
          'h-[min(964px,89vw)] min-h-[68svh] w-[min(1303px,120vw)]',
          '-translate-x-1/2 -translate-y-1/2'
        )}
      >
        <motion.div
          className="hero-dot-grid h-full w-full"
          style={{ transform: reducedMotion ? undefined : drift }}
        />
      </div>

      {/*
        Image Trail (React Bits, variant 1). An additive layer only — it sits
        above the dot grid and below the copy and the top bar, is
        `pointer-events: none`, and is clipped by this section's own
        `overflow: hidden`. Mouse pointers only, off under reduced motion.
        Nothing above or below this line changed to accommodate it.
      */}
      <HeroImageTrail hostRef={sectionRef} />

      {/* Top bar (0:155) */}
      <motion.header
        className={cn(
          'absolute inset-x-0 top-[47px] z-20 flex items-center justify-between',
          BAR_INSET
        )}
        variants={rise}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <Link href="/" aria-label="Neuvo — home" className="relative block">
          <Image
            src="/images/hero/neuvo-logo.svg"
            alt="Neuvo"
            width={144}
            height={42}
            priority
            className="h-[42px] w-[144.216px] max-w-[36vw] object-contain object-left"
          />
        </Link>

        <a
          href="#contact"
          /* Read by the Hero cursor, which shows it inside the disc on hover.
             An attribute rather than a class: this is COPY, and copy cannot be
             inferred from the DOM. Nothing here renders it. */
          data-cursor-label="Hello"
          className={cn(
            'font-grotesk inline-flex w-[162px] max-w-[34vw] items-center justify-center',
            'rounded-full bg-neuvo-red p-[10px] font-bold text-white',
            NAV_LABEL_SIZE,
            // Section hover: the fill rises from the bottom edge. Both Hero
            // buttons swap to the other brand colour, so the label stays white
            // in either state and nothing but the surface changes.
            'hv hv--rise [--hv-fill:#000000]'
          )}
        >
          Say Hello
        </a>
      </motion.header>

      {/* Copy block (0:144) */}
      <div className="relative z-10 flex min-h-[100svh] items-center justify-center px-[clamp(1.5rem,5vw,3rem)]">
        {/* 86vw keeps the copy clear of the right-edge menu tab on narrow
            viewports; the cap gives the enlarged headline room to keep Figma's
            two-line break after "Hasn't". */}
        <div className="flex w-full max-w-[min(1100px,86vw)] -translate-y-[5vh] flex-col items-center gap-[10.31px] px-[25px] py-[24px]">
          {/* Eyebrow pill (0:145) */}
          <motion.p
            variants={rise}
            initial="hidden"
            animate="visible"
            custom={0.05}
            className={cn(
              // A hook for the Hero cursor's badge state, which is lighter than
              // its headline state. Purely a selector — no styling attached.
              'hero-badge',
              'font-grotesk flex max-w-full items-center justify-center gap-[10px] text-center',
              'rounded-full border border-neuvo-green-line bg-neuvo-green-soft',
              'px-[25px] py-[8px] font-medium text-neuvo-green',
              // Stays on one line wherever it fits; wraps rather than overflowing.
              'whitespace-nowrap max-[380px]:whitespace-normal',
              LABEL_SIZE
            )}
          >
            <span
              aria-hidden
              className="block size-[0.446em] shrink-0 rounded-full bg-neuvo-green"
            />
            from visitor to loyal customer
          </motion.p>

          {/* Headline (0:148) */}
          <h1
            className={cn(
              'font-grotesk text-center font-bold text-neuvo-ink',
              HEADLINE_SIZE,
              'leading-[1.05] tracking-[-0.015em]'
            )}
          >
            <span className="sr-only">We Design What Hasn’t been Seen</span>
            <span
              aria-hidden
              className="mx-auto flex max-w-[1100px] flex-wrap items-baseline justify-center gap-x-[0.24em]"
            >
              {HEADLINE.map((text, index) => (
                <span key={text} className="block overflow-hidden py-[0.02em]">
                  <motion.span
                    className="block"
                    custom={index}
                    variants={word}
                    initial="hidden"
                    animate="visible"
                  >
                    {text}
                  </motion.span>
                </span>
              ))}
            </span>
          </h1>

          {/* CTA (0:149). Motion owns the outer transform for the entrance, so
              the hover scale lives on the inner span to avoid clobbering it. */}
          <motion.a
            href="#contact"
            variants={rise}
            initial="hidden"
            animate="visible"
            custom={0.6}
            data-cursor-label="Start"
            className="hv-host group inline-block"
          >
            <span
              className={cn(
                'font-grotesk inline-flex items-center justify-center whitespace-nowrap',
                'rounded-full bg-black px-[25px] py-[12px] font-medium text-white',
                LABEL_SIZE,
                // Same rise as "Say Hello", filling to the other brand colour.
                'hv hv--rise [--hv-fill:var(--neuvo-red)]'
              )}
            >
              Start your project now
            </span>
          </motion.a>
        </div>
      </div>

    </section>
  )
}

export default Hero
