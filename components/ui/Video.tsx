'use client'
import { SiteElement } from '@/components/studio/SiteContent'


import { useRef, useEffect, useState } from 'react'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { useReducedMotion } from '@/hooks/useReducedMotion'

interface VideoProps {
  src: string
  poster?: string
  className?: string
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
  playsInline?: boolean
}

export function Video({
  src,
  poster,
  className = '',
  autoPlay = true,
  loop = true,
  muted = true,
  playsInline = true,
}: VideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { ref: containerRef, isVisible } = useIntersectionObserver({
    threshold: 0.1,
    freezeOnceVisible: true,
  })
  const reducedMotion = useReducedMotion()
  const [isLoaded, setIsLoaded] = useState(false)

  // Lazy loading with IntersectionObserver
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (isVisible && !reducedMotion) {
      video.src = src
      video.load()
    }
  }, [isVisible, src, reducedMotion])

  // Respect reduced motion
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (reducedMotion) {
      video.pause()
    } else if (isVisible && autoPlay) {
      video.play().catch(() => {
        // Autoplay was prevented, show play button
      })
    }
  }, [reducedMotion, isVisible, autoPlay])

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <SiteElement component={"video"} cmsId="5ee8f2d14f4a" cmsSource="components/ui/Video.tsx"
        ref={videoRef}
        poster={poster}
        loop={loop && !reducedMotion}
        muted={muted}
        playsInline={playsInline}
        onLoadedData={() => setIsLoaded(true)}
        className={`w-full h-full object-cover ${!isLoaded ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
      />
      {!isLoaded && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}
    </div>
  )
}

export default Video
