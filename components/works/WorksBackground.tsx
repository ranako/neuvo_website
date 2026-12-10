'use client'

import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/**
 * Atmosphere behind the Works grid.
 *
 * This layer exists so the cards' backdrop-filter has something to refract:
 * black space with isolated red light sources and a few light trails. Without
 * shapes of real contrast behind them, translucent panels on black just read
 * as flat grey rectangles.
 *
 * Order is back to front — base, shapes, trails, then a vignette. Everything
 * is pointer-events-none and sits below the content, which carries z-10.
 */
export function WorksBackground() {
  const driftRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const drift = driftRef.current
    const root = rootRef.current
    if (!drift || !root) return

    const mm = gsap.matchMedia()
    // Scroll parallax on the light sources only, so they lag the page slightly.
    // One transform on one wrapper — the cards and text are untouched.
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        drift,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        }
      )
    })

    return () => mm.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Base — black space */}
      <div className="absolute inset-0 bg-[#060504]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#080808_0%,#050505_45%,#0b0b0b_100%)]" />

      {/* Light sources. Drifting slowly, and lagging the scroll. */}
      <div ref={driftRef} className="absolute inset-[-15%] will-change-transform">
        {/* 1 — large dark-red blob, upper left, partly off-canvas */}
        <span
          className={cn(
            'absolute left-[-10%] top-[4%] h-[450px] w-[450px] rounded-full',
            'bg-[rgba(148,115,73,0.35)] blur-[100px]',
            'animate-[works-drift-a_18s_ease-in-out_infinite] motion-reduce:animate-none'
          )}
        />
        {/* 2 — wide elliptical source behind the right of the grid */}
        <span
          className={cn(
            'absolute right-[-8%] top-[26%] h-[250px] w-[600px] rounded-full',
            'bg-[rgba(148,115,73,0.18)] blur-[100px]',
            'animate-[works-drift-b_23s_ease-in-out_infinite] motion-reduce:animate-none'
          )}
          style={{ rotate: '-20deg' }}
        />
        {/* 3 — small bright orb, sitting behind a card so it shows through */}
        <span
          className={cn(
            'absolute left-[46%] top-[52%] h-[220px] w-[220px] rounded-full',
            'bg-[rgba(148,115,73,0.2)] blur-[70px]',
            'animate-[works-drift-a_14s_ease-in-out_infinite_reverse] motion-reduce:animate-none'
          )}
        />
        {/* 4 — near-black mass for contrast rather than brightness */}
        <span
          className={cn(
            'absolute left-[8%] top-[68%] h-[520px] w-[520px] rounded-full',
            'bg-[rgba(18,0,2,0.85)] blur-[110px]',
            'animate-[works-drift-b_25s_ease-in-out_infinite] motion-reduce:animate-none'
          )}
        />
        {/* 5 — second orb low right, keeps the lower grid from going flat */}
        <span
          className={cn(
            'absolute right-[12%] top-[80%] h-[260px] w-[260px] rounded-full',
            'bg-[rgba(148,115,73,0.16)] blur-[90px]',
            'animate-[works-drift-a_20s_ease-in-out_infinite] motion-reduce:animate-none'
          )}
        />
      </div>

      {/* Light trails — a few, deliberately uneven, never a grid */}
      {[
        { top: '18%', left: '-8%', width: '70%', rotate: '-28deg', opacity: 0.22 },
        { top: '47%', left: '30%', width: '64%', rotate: '16deg', opacity: 0.16 },
        { top: '72%', left: '-4%', width: '58%', rotate: '-19deg', opacity: 0.18 },
      ].map((line, i) => (
        <span
          key={i}
          className="absolute h-px bg-gradient-to-r from-transparent via-[#765634] to-transparent blur-[0.5px]"
          style={{
            top: line.top,
            left: line.left,
            width: line.width,
            opacity: line.opacity,
            transform: `rotate(${line.rotate})`,
          }}
        />
      ))}

      {/* Curved trails */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.18]"
        viewBox="0 0 1440 3000"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="works-trail-a" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#765634" stopOpacity="0" />
            <stop offset="45%" stopColor="#765634" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#765634" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="works-trail-b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#765634" stopOpacity="0" />
            <stop offset="55%" stopColor="#765634" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#765634" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-120 520 C 340 320, 800 720, 1560 380" stroke="url(#works-trail-a)" strokeWidth="1.5" />
        <path d="M-120 1700 C 420 2040, 900 1420, 1560 1820" stroke="url(#works-trail-b)" strokeWidth="1.5" />
        <path d="M-120 2520 C 380 2300, 860 2780, 1560 2440" stroke="url(#works-trail-a)" strokeWidth="1.5" />
      </svg>

      {/* Vignette — keeps the atmosphere from competing with the cards */}
      <div className="absolute inset-0 bg-[radial-gradient(125%_85%_at_50%_50%,transparent_38%,rgba(3,3,3,0.7)_100%)]" />
    </div>
  )
}

export default WorksBackground
