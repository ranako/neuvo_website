'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Smooth scroll provider using Lenis with GSAP ScrollTrigger sync
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const reducedMotion = useReducedMotion()

  // Run once on document reload, before the scrolling engine starts.
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (navigation?.type !== 'reload' || location.hash) return
    const reset = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    reset()
    const frame = requestAnimationFrame(reset)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Skip smooth scroll if reduced motion is preferred
    if (reducedMotion) return

    // Initialize Lenis
    const lenis = new Lenis({
      // 0.9 rather than 1.2: the longer settle read as sluggish once
      // scroll-driven sections were scrubbing against it.
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.15,
      touchMultiplier: 2,
    })

    lenisRef.current = lenis
    const setScrollLock = (event: Event) => {
      if ((event as CustomEvent<boolean>).detail) lenis.stop()
      else lenis.start()
    }
    window.addEventListener('neuvo:scroll-lock', setScrollLock)
    const resetScroll = () => lenis.scrollTo(0, { immediate: true, force: true })
    window.addEventListener('neuvo:scroll-to-top', resetScroll)
    const scrollToTarget=(event:Event)=>{const top=(event as CustomEvent<number>).detail;if(Number.isFinite(top))lenis.scrollTo(top,{immediate:true,force:true})}
    window.addEventListener('neuvo:scroll-to-target',scrollToTarget)

    // Sync with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update)

    // GSAP ticker for smooth animation frame
    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)

    // Prevent lag smoothing
    gsap.ticker.lagSmoothing(0)

    return () => {
      window.removeEventListener('neuvo:scroll-lock', setScrollLock)
      window.removeEventListener('neuvo:scroll-to-top', resetScroll)
      window.removeEventListener('neuvo:scroll-to-target',scrollToTarget)
      lenis.destroy()
      gsap.ticker.remove(raf)
    }
  }, [reducedMotion])

  return <>{children}</>
}

export default SmoothScrollProvider
