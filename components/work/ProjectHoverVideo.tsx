'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import './project-hover-video.css'

export function ProjectHoverVideo({ src, label, triggerSelector }: {
  src: string
  label?: string
  triggerSelector?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const togglePreview = useRef<() => void>(() => {})
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    const frame = video?.parentElement
    const trigger = frame?.closest<HTMLElement>(triggerSelector ?? '[data-project-expand]') ?? frame
    if (!video || !frame || !trigger) return

    const motion = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
    let hovering = false
    let manual = false
    const stop = () => {
      hovering = false
      manual = false
      if (label) setPlaying(false)
      video.removeAttribute('data-playing')
      video.pause()
      if (video.readyState > 0) video.currentTime = 0
    }
    const load = () => {
      if (!video.hasAttribute('src')) {
        video.src = src
      }
    }
    const play = () => {
      load()
      video.muted = true
      void video.play().catch(() => {
        if (video.paused) stop()
      })
    }
    const start = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !motion.matches || document.hidden || trigger.closest('[inert]')) return
      hovering = true
      play()
    }
    const leave = () => { if (!manual) stop() }
    togglePreview.current = () => {
      if (hovering || manual) stop()
      else { manual = true; play() }
    }
    const show = () => {
      if ((manual || (hovering && motion.matches)) && !document.hidden && !trigger.closest('[inert]')) {
        video.dataset.playing = 'true'
        if (label) setPlaying(true)
      }
      else stop()
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
      else if (label && motion.matches && !document.hidden && !video.hasAttribute('src')) {
        // Prepare the single opening gallery clip as it enters view.
        video.preload = 'metadata'
        load()
      }
    })
    observer.observe(frame)
    const availability = new MutationObserver(() => { if (trigger.closest('[inert]')) stop() })
    availability.observe(trigger, { attributes: true, attributeFilter: ['inert'] })
    const visibility = () => { if (document.hidden) stop() }
    trigger.addEventListener('pointerenter', start)
    trigger.addEventListener('pointerleave', leave)
    trigger.addEventListener('pointercancel', stop)
    video.addEventListener('playing', show)
    video.addEventListener('error', stop)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('blur', stop)
    motion.addEventListener('change', stop)
    // A replacement in Studio can mount while the pointer is already here.
    if (triggerSelector && trigger.matches(':hover') && motion.matches && !document.hidden && !trigger.closest('[inert]')) {
      hovering = true
      play()
    }
    return () => {
      observer.disconnect()
      availability.disconnect()
      trigger.removeEventListener('pointerenter', start)
      trigger.removeEventListener('pointerleave', leave)
      trigger.removeEventListener('pointercancel', stop)
      video.removeEventListener('playing', show)
      video.removeEventListener('error', stop)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('blur', stop)
      motion.removeEventListener('change', stop)
      stop()
      if (video.hasAttribute('src')) {
        video.removeAttribute('src')
        video.load()
      }
    }
  }, [src, label, triggerSelector])

  return <>
    <video ref={ref} className="project-hover-video" preload="none" muted playsInline loop aria-hidden="true" />
    {label && <button type="button" className="project-hover-video__toggle" aria-label={`${playing ? 'Pause' : 'Play'} ${label}`} onClick={() => togglePreview.current()}>
      {playing ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}
    </button>}
  </>
}
