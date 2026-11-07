'use client'

import { useEffect } from 'react'

/** Keep the reveal's overlap inside the FAQ, including collapsed answers. */
export function StoryFooterBoundary() {
  useEffect(() => {
    const faq = document.querySelector('.story-faq')
    const footer = document.querySelector('#footer')
    const host = document.querySelector<HTMLElement>('.footer-reveal')
    if (!faq || !footer || !host) return
    const measure = () => {
      const overlap = Math.min(faq.getBoundingClientRect().height, footer.getBoundingClientRect().height)
      host.style.setProperty('--story-footer-overlap', `${Math.floor(overlap)}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(faq)
    observer.observe(footer)
    return () => {
      observer.disconnect()
      host.style.removeProperty('--story-footer-overlap')
    }
  }, [])
  return null
}
