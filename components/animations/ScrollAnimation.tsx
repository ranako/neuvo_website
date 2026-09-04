'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '@/hooks/useReducedMotion'

// Register plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

interface FadeInProps {
  children: React.ReactNode
  direction?: 'up' | 'down' | 'left' | 'right'
  delay?: number
  duration?: number
  className?: string
  once?: boolean
}

/**
 * Fade in animation component using GSAP
 */
export function FadeIn({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.8,
  className = '',
  once = true,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  const directionValues = {
    up: { y: 50, x: 0 },
    down: { y: -50, x: 0 },
    left: { x: 50, y: 0 },
    right: { x: -50, y: 0 },
  }

  useEffect(() => {
    if (!ref.current || reducedMotion) return

    const element = ref.current
    const fromVars = {
      opacity: 0,
      ...directionValues[direction],
    }
    const toVars = {
      opacity: 1,
      x: 0,
      y: 0,
      duration,
      delay,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 85%',
        toggleActions: once ? 'play none none none' : 'play reverse play reverse',
      },
    }

    gsap.fromTo(element, fromVars, toVars)

    return () => {
      ScrollTrigger.getAll()
        .filter((st) => st.vars.trigger === element)
        .forEach((st) => st.kill())
    }
  }, [direction, delay, duration, once, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface StaggerRevealProps {
  children: React.ReactNode[]
  stagger?: number
  duration?: number
  className?: string
}

/**
 * Staggered reveal animation
 */
export function StaggerReveal({
  children,
  stagger = 0.1,
  duration = 0.6,
  className = '',
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || reducedMotion) return

    const elements = ref.current.children

    gsap.fromTo(
      elements,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 80%',
        },
      }
    )

    return () => {
      ScrollTrigger.getAll()
        .filter((st) => st.vars.trigger === ref.current)
        .forEach((st) => st.kill())
    }
  }, [stagger, duration, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface ScrollProgressProps {
  className?: string
}

/**
 * Scroll progress indicator
 */
export function ScrollProgress({ className = '' }: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return

    const progress = ref.current

    gsap.to(progress, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
      },
    })
  }, [])

  return (
    <div
      ref={ref}
      className={`fixed top-0 left-0 right-0 h-1 bg-accent origin-left z-50 ${className}`}
      style={{ transform: 'scaleX(0)' }}
    />
  )
}

export default FadeIn
