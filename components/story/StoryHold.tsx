'use client'

import { useEffect, useRef } from 'react'

/** Hold the last viewport of a section while the following section covers it. */
export function StoryHold({ children, className }: { children: React.ReactNode; className: string }) {
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = content.current
    if (!element) return
    const measure = () => element.style.setProperty('--story-hold-height', `${element.getBoundingClientRect().height}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <div className={`story-hold ${className}`}><div className="story-hold-content" ref={content}>{children}</div><div className="story-hold-travel" aria-hidden="true" /></div>
}
