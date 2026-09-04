import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'

// Register GSAP plugins
if (typeof window !== 'undefined') {
  /*
   * MorphSVGPlugin was registered here for the System entrance. The entrance
   * now generates its silhouette per frame from measured geometry instead of
   * interpolating between fixed paths (see `silhouette` in lib/system.ts), so
   * nothing imports it and it is no longer shipped.
   */
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, MotionPathPlugin)

  // Configure ScrollTrigger defaults
  ScrollTrigger.defaults({
    toggleActions: 'play none none reverse',
  })

  // Exposed in development only, so scroll-driven sections can be inspected
  // and driven from the console or an automated browser.
  if (process.env.NODE_ENV === 'development') {
    ;(window as unknown as { ScrollTrigger?: typeof ScrollTrigger }).ScrollTrigger =
      ScrollTrigger
  }
}

export { gsap, ScrollTrigger }

// Lenis integration helper
export function syncLenisWithScrollTrigger(lenis: any) {
  if (typeof window === 'undefined') return

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time: number) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

// Smooth scroll helper
export function scrollTo(target: string | number | Element, offset = 0) {
  gsap.to(window, {
    duration: 1,
    scrollTo: { y: target, offsetY: offset },
    ease: 'power2.inOut',
  })
}
