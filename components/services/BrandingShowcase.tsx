"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { Observer } from 'gsap/Observer'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './branding-showcase.css'

import type { Pair, Slide } from './service-data'
import { showcaseNotes } from './showcase-notes'

export function BrandingShowcase({ slides, heading, label }: { slides: Slide[]; heading: Pair; label: string }) {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const changeSlide = useRef<(index: number, instant?: boolean) => void>(() => {})
  const [active, setActive] = useState(0)
  const current = useRef(0)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced || !root.current || !stage.current) return
    gsap.registerPlugin(Observer)
    let observer: Observer | undefined
    let animation: gsap.core.Timeline | undefined
    let pin: ScrollTrigger | undefined
    let locked = false
    let busy = false
    let armed = true
    current.current = 0
    setActive(0)
    const lock = (value: boolean) => {
      locked = value
      window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: value }))
    }
    const context = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.brand-showcase__panel')
      const photos = gsap.utils.toArray<HTMLElement>('.brand-showcase__photo')
      gsap.set(panels.slice(1), { autoAlpha: 0 })
      gsap.set(photos.slice(1), { autoAlpha: 0 })
      const leave = (direction: number) => {
        observer?.disable()
        lock(false)
        if (pin) window.scrollTo({ top: direction > 0 ? pin.end + 3 : pin.start - 3, behavior: 'instant' })
      }
      const change = (index: number, instant = false) => {
        if (busy && instant) animation?.progress(1)
        if (busy) return
        if (index < 0 || index >= slides.length) { leave(index < 0 ? -1 : 1); return }
        const previous = current.current
        if (index === previous) return
        busy = true
        const direction = index > previous ? 1 : -1
        gsap.set(panels[index], { autoAlpha: 1, zIndex: 2 })
        gsap.set(panels[previous], { zIndex: 1 })
        gsap.set(photos[index], { autoAlpha: 1, zIndex: 2 })
        gsap.set(photos[previous], { zIndex: 1 })
        animation = gsap.timeline({ defaults: { duration: instant ? 0 : .8, ease: 'expo.inOut' }, onComplete: () => {
          gsap.set(panels[previous], { autoAlpha: 0 })
          gsap.set(photos[previous], { autoAlpha: 0 })
          current.current = index
          busy = false
        } })
          .fromTo(panels[index].querySelector('.brand-showcase__outer'), { xPercent: 100 * direction }, { xPercent: 0 }, 0)
          .fromTo(panels[index].querySelector('.brand-showcase__inner'), { xPercent: -100 * direction }, { xPercent: 0 }, 0)
          .fromTo(panels[index].querySelector('.brand-showcase__word'), { xPercent: -12 * direction, yPercent: 16, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, autoAlpha: 1 }, 0)
          .to(panels[previous].querySelector('.brand-showcase__word'), { xPercent: 12 * direction, autoAlpha: 0, duration: instant ? 0 : .25 }, 0)
          .fromTo(panels[index].querySelector('.brand-showcase__back img'), { scale: 1.12, xPercent: -3 * direction }, { scale: 1, xPercent: 0 }, 0)
          .fromTo(photos[index], { xPercent: 105 * direction, scale: 1.08 }, { xPercent: 0, scale: 1 }, 0)
          .to(photos[previous], { xPercent: -105 * direction, scale: .98 }, 0)
          .fromTo(panels[index].querySelectorAll('.brand-showcase__copy > *'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: instant ? 0 : .55, stagger: instant ? 0 : .07, ease: 'power3.out' }, instant ? 0 : .25)
        setActive(index)
      }
      changeSlide.current = change
      observer = Observer.create({
        target: window, type: 'wheel,touch', preventDefault: true,
        wheelSpeed: -1, tolerance: 18, onStopDelay: .2,
        onStop: () => { armed = true },
        onUp: () => { if (armed && !busy) { armed = false; change(current.current + 1) } },
        onDown: () => { if (armed && !busy) { armed = false; change(current.current - 1) } },
      })
      observer.disable()
      const enter = (self: ScrollTrigger) => {
        if (locked) return
        armed = true
        lock(true)
        window.scrollTo({ top: self.start + 1, behavior: 'instant' })
        observer?.enable()
      }
      pin = ScrollTrigger.create({
        trigger: root.current, pin: stage.current, start: 'top top', end: '+=64',
        anticipatePin: 1, invalidateOnRefresh: true,
        onEnter: enter, onEnterBack: enter,
        onLeave: () => { observer?.disable(); lock(false) },
        onLeaveBack: () => { observer?.disable(); lock(false) },
      })
    }, root)
    let mounted = true
    document.fonts.ready.then(() => { if (mounted) ScrollTrigger.refresh() })
    return () => {
      mounted = false
      animation?.kill()
      observer?.kill()
      if (locked) lock(false)
      changeSlide.current = () => {}
      context.revert()
    }
  }, [reduced, slides])

  const goTo = (index: number, instant = false) => changeSlide.current(index, instant)

  return <section data-service-cursor-section="showcase" className="brand-showcase" ref={root} data-reduced={reduced} aria-labelledby="brand-showcase-title" tabIndex={reduced ? undefined : 0} onKeyDown={event => {
    if (event.target !== event.currentTarget || reduced) return
    const forward = ['ArrowDown', 'ArrowRight', 'PageDown']
    const backward = ['ArrowUp', 'ArrowLeft', 'PageUp']
    if (forward.includes(event.key) || backward.includes(event.key)) {
      event.preventDefault()
      goTo(current.current + (forward.includes(event.key) ? 1 : -1), true)
    }
  }}>
    <div className="brand-showcase__stage" ref={stage}>
      <header className="brand-showcase__heading"><span><SiteText id="3f727536b300" value={"02 / "} source="components/services/BrandingShowcase.tsx"/><SiteText id="44ce2608e6ee" value={label} source="components/services/BrandingShowcase.tsx"/></span><h2 id="brand-showcase-title"><SiteText id="28bf56f52e7e" value={heading[0]} source="components/services/BrandingShowcase.tsx"/> <em><SiteText id="e3bca168306d" value={heading[1]} source="components/services/BrandingShowcase.tsx"/></em></h2></header>
      <div className="brand-showcase__panels">{slides.map((slide, i) => <article className="brand-showcase__panel" key={slide.word} aria-hidden={!reduced && active !== i}>
        <div className="brand-showcase__outer"><div className="brand-showcase__inner">
          <div className="brand-showcase__word-anchor" aria-hidden="true"><span className="brand-showcase__word"><SiteText id="064d2986c3e6" value={slide.word} source="components/services/BrandingShowcase.tsx"/></span></div>
          <div className="brand-showcase__back"><SiteElement cmsInstance={slide.word} component={Image} cmsId="86784ae60d26" cmsSource="components/services/BrandingShowcase.tsx" src={slides[(i + 1) % slides.length].image} alt="" fill sizes="55vw" /></div>
          {reduced && <div className="brand-showcase__static-photo"><SiteElement cmsInstance={slide.word} component={Image} cmsId="485b4af97157" cmsSource="components/services/BrandingShowcase.tsx" src={slide.image} alt={slide.alt} fill sizes="(max-width: 700px) 90vw, 60vw" /></div>}
          <div className="brand-showcase__copy"><span><SiteText id="c00f9bc6cd0a" value={"0"} source="components/services/BrandingShowcase.tsx"/>{i + 1} <SiteText id="f8e6f977183f" value={" / "} source="components/services/BrandingShowcase.tsx"/><SiteText id="dc9180d7c4b2" value={slide.word} source="components/services/BrandingShowcase.tsx"/></span><h3><SiteText id="2433949b2f2d" value={slide.title} source="components/services/BrandingShowcase.tsx"/></h3><p><SiteText id="24774c1beb70" value={slide.text} source="components/services/BrandingShowcase.tsx"/></p>{showcaseNotes[slide.word] && <p className="brand-showcase__detail"><SiteText id="c169f49d4d78" value={showcaseNotes[slide.word]} source="components/services/BrandingShowcase.tsx"/></p>}</div>
        </div></div>
      </article>)}</div>
      {!reduced && <><div className="brand-showcase__photos">{slides.map(slide => <div className="brand-showcase__photo" key={slide.word}><SiteElement cmsInstance={slide.word} component={Image} cmsId="7d2d60ba82c3" cmsSource="components/services/BrandingShowcase.tsx" src={slide.image} alt={slide.alt} fill sizes="(max-width: 700px) 90vw, 60vw" onLoad={() => ScrollTrigger.refresh()} /></div>)}</div>
      <nav className="brand-showcase__nav" aria-label={`${label} slides`}><span className="brand-showcase__count" aria-live="polite"><SiteText id="72819c954dfd" value={"0"} source="components/services/BrandingShowcase.tsx"/>{active + 1}<small> <SiteText id="0c64ba503a13" value={" / 03"} source="components/services/BrandingShowcase.tsx"/></small></span><div className="brand-showcase__dots">{slides.map((slide,i) => <button key={slide.word} onClick={e => goTo(i, e.detail === 0)} aria-label={`Show ${slide.word}`} aria-pressed={active === i}><span /></button>)}</div><div className="brand-showcase__arrows"><button disabled={active === 0} onClick={e => goTo(active - 1,e.detail === 0)} aria-label="Previous showcase slide"><ArrowLeft size={20} /></button><button disabled={active === slides.length - 1} onClick={e => goTo(active + 1,e.detail === 0)} aria-label="Next showcase slide"><ArrowRight size={20} /></button></div></nav>
      <span className="brand-showcase__hint"><SiteText id="46fc6a8a9540" value={"One scroll, one idea / Studio concept imagery"} source="components/services/BrandingShowcase.tsx"/></span></>}
    </div>
  </section>
}
