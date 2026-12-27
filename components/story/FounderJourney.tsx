'use client'

import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import { SiteElement, SiteText, useSiteAsset } from '@/components/studio/SiteContent'
import { gsap } from '@/lib/gsap'
import { SilentMediaVideo } from '@/components/ui/SilentMediaVideo'
import { FounderHandwriting } from './FounderHandwriting'

const source = 'app/our-story/page.tsx'

export function FounderJourney() {
  const video = useSiteAsset('story-origin-video', source)
  const chapter = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const section = chapter.current
    if (!section) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // The stationery passes more slowly than the printed page around it.
      gsap.fromTo('.origin-photo > img', { yPercent: -6 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: '.origin-photo', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      const signature = section.querySelector('.origin-signature')
      const strokes = section.querySelectorAll<SVGPathElement>('[data-ink-stroke]')
      if (!signature || !strokes.length) return
      const writing = gsap.timeline({
        scrollTrigger: { trigger: signature, start: 'bottom 127%', end: 'bottom 98%', scrub: true },
      })
      for (const stroke of strokes) {
        writing.fromTo(stroke, { strokeDashoffset: 1, visibility: 'hidden' }, {
          strokeDashoffset: 0, visibility: 'visible', ease: 'none', duration: Number(stroke.dataset.inkLength),
        })
      }
    }, section)
    return () => media.revert()
  }, [video])

  return (
    <section ref={chapter} id="founder-introduction" className="founder-story founder-story--flow" aria-labelledby="story-origin-title">
      <div className="origin-text">
        <h2 id="story-origin-title">
          <SiteText id="b4d91f827ac3" value="How the studio began" source={source} />
        </h2>
      </div>
      <div className="origin-photo">
        <SiteElement component={Image} cmsId="story-origin-photo" cmsSource={source}
          src="/images/story/figma/hero-source-1.png" fill sizes="(max-width: 700px) 100vw, 56vw"
          alt="Neuvo stationery beside a pen and a page of sketches" />
        {video && <SilentMediaVideo src={video} className="origin-video" />}
      </div>
      <div className="origin-notes">
        <div className="origin-copy">
          <p><SiteText id="9e478394dec8" source={source} value="We started with a question. How can a brand feel like itself in both a tiny mark and the way a website moves?" /></p>
          <p><SiteText id="a847c15bde39" source={source} value="That question brought us together at Neuvo Haus. Our designers and developers share the first sketch. A line drawn for a logo might become the gesture that opens a page." /></p>
        </div>
        <p className="origin-signature"><FounderHandwriting kind="closing" /></p>
      </div>
    </section>
  )
}
