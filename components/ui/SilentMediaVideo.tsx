'use client'

import { useEffect, useRef } from 'react'

export function SilentMediaVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    delete video.dataset.playing
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let visible = false
    const sync = () => {
      if (visible && motion.matches && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(video)
    motion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [src])

  return <video ref={ref} className={className} src={src} muted loop playsInline preload="none" aria-hidden="true"
    onPlaying={event => { event.currentTarget.dataset.playing = '' }}
    onError={event => { delete event.currentTarget.dataset.playing }} />
}
