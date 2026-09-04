'use client'

import { useEffect, useRef } from 'react'
import anime from 'animejs'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface AnimeFadeInProps {
  children: React.ReactNode
  className?: string
  delay?: number
  duration?: number
  direction?: 'up' | 'down' | 'left' | 'right'
  distance?: number
}

export function AnimeFadeIn({
  children,
  className = '',
  delay = 0,
  duration = 600,
  direction = 'up',
  distance = 30,
}: AnimeFadeInProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { ref: observerRef, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    const directions: Record<string, object> = {
      up: { translateY: [distance, 0] },
      down: { translateY: [-distance, 0] },
      left: { translateX: [distance, 0] },
      right: { translateX: [-distance, 0] },
    }

    anime({
      targets: ref.current,
      ...directions[direction],
      opacity: [0, 1],
      duration,
      delay,
      easing: 'easeOutQuad',
    })
  }, [isVisible, direction, distance, duration, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={observerRef} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}

interface AnimeStaggerProps {
  children: React.ReactNode[]
  className?: string
  stagger?: number
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
}

export function AnimeStagger({
  children,
  className = '',
  stagger = 50,
  delay = 0,
  direction = 'up',
}: AnimeStaggerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { ref: observerRef, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    const directions: Record<string, object> = {
      up: { translateY: [20, 0] },
      down: { translateY: [-20, 0] },
      left: { translateX: [20, 0] },
      right: { translateX: [-20, 0] },
    }

    anime({
      targets: ref.current.children,
      ...directions[direction],
      opacity: [0, 1],
      delay: anime.stagger(stagger, { start: delay }),
      duration: 400,
      easing: 'easeOutQuad',
    })
  }, [isVisible, direction, stagger, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={observerRef} className={className}>
      {children.map((child, index) => (
        <div key={index} style={{ opacity: 0 }}>
          {child}
        </div>
      ))}
    </div>
  )
}

interface AnimeScaleProps {
  children: React.ReactNode
  className?: string
  delay?: number
  from?: number
}

export function AnimeScale({
  children,
  className = '',
  delay = 0,
  from = 0.8,
}: AnimeScaleProps) {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    anime({
      targets: ref.current,
      scale: [from, 1],
      opacity: [0, 1],
      duration: 500,
      delay,
      easing: 'easeOutBack',
    })
  }, [isVisible, from, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}

interface AnimeRotateProps {
  children: React.ReactNode
  className?: string
  delay?: number
  degrees?: number
}

export function AnimeRotate({
  children,
  className = '',
  delay = 0,
  degrees = 10,
}: AnimeRotateProps) {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    anime({
      targets: ref.current,
      rotate: [degrees, 0],
      opacity: [0, 1],
      duration: 600,
      delay,
      easing: 'easeOutQuad',
    })
  }, [isVisible, degrees, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}

interface AnimeBlurProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function AnimeBlur({
  children,
  className = '',
  delay = 0,
}: AnimeBlurProps) {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    anime({
      targets: ref.current,
      filter: ['blur(10px)', 'blur(0px)'],
      opacity: [0, 1],
      duration: 800,
      delay,
      easing: 'easeOutQuad',
    })
  }, [isVisible, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}

interface AnimeBounceProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function AnimeBounce({
  children,
  className = '',
  delay = 0,
}: AnimeBounceProps) {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!ref.current || !isVisible || reducedMotion) return

    anime({
      targets: ref.current,
      translateY: [-20, 0],
      opacity: [0, 1],
      duration: 600,
      delay,
      easing: 'easeOutBounce',
    })
  }, [isVisible, delay, reducedMotion])

  if (reducedMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}

export default AnimeFadeIn
