'use client'

import { useEffect, useRef, useState } from 'react'

interface UseIntersectionObserverOptions {
  threshold?: number | number[]
  rootMargin?: string
  root?: Element | null
  freezeOnceVisible?: boolean
}

/**
 * Hook to observe element intersection
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>({
  threshold = 0,
  rootMargin = '0px',
  root = null,
  freezeOnceVisible = false,
}: UseIntersectionObserverOptions = {}) {
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null)
  const [isVisible, setIsVisible] = useState(false)
  const elementRef = useRef<T | null>(null)
  const frozen = useRef(false)

  const updateEntry = ([entry]: IntersectionObserverEntry[]) => {
    setEntry(entry)
    setIsVisible(entry.isIntersecting)

    if (freezeOnceVisible && entry.isIntersecting) {
      frozen.current = true
    }
  }

  useEffect(() => {
    const element = elementRef.current
    if (!element || frozen.current) return

    const observer = new IntersectionObserver(updateEntry, {
      threshold,
      rootMargin,
      root,
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold, rootMargin, root])

  return { ref: elementRef, entry, isVisible }
}
