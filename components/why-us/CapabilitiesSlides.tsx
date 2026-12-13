"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from "react"
import Image from 'next/image'
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Observer } from "gsap/Observer"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import "./capabilities-slides.css"

const slides = [
  { title: "Start to Finish", label: "Connected.", image: "studio", text: "One team from the first conversation to the final handover. Strategy, design, development, and launch stay connected." },
  { title: "Speed", label: "Momentum.", image: "speed", text: "Clear decisions, short feedback loops, and focused execution keep the work moving without losing the details." },
  { title: "Experienced Pros", label: "Ownership.", image: "pros", text: "Designers and developers who understand the brief, explain their decisions, and take responsibility for the work." },
  { title: "Top Quality", label: "Precision.", image: "quality", text: "Thoughtful typography, responsive layouts, and carefully tested interactions. The details matter because your audience notices them." },
  { title: "Scale", label: "Forward.", image: "scale", text: "A flexible team and reusable systems that grow with your product, campaign, or next stage of business." },
]
const notes = [
  'A shared brief and open conversation keep every discipline working towards the same outcome. You know who is involved and what happens next.',
  'We agree priorities early and share work while it is taking shape, so useful feedback arrives when it can still make a difference.',
  'You speak directly with the people making the work. Decisions stay clear, questions get answered, and the brief stays close throughout.',
  'We check the less visible moments too: small screens, keyboard access, loading states and the practical details behind a polished result.',
  'Reusable components, organised assets and clear guidance give your team something useful to build on after the first launch.',
]

// Alternative to Capabilities.tsx: the layered horizontal-wipe reference,
// scoped to a pinned section so the rest of the page keeps native scrolling.
export function CapabilitiesSlides() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const goTo = useRef<(index: number, instant?: boolean) => void>(() => {})
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !root.current || !stage.current) return
    gsap.registerPlugin(ScrollTrigger, Observer)
    let observer: Observer
    let locked = false
    let busy = false
    let armed = true
    let current = 0
    let transition: gsap.core.Timeline | undefined
    const lock = (value: boolean) => {
      locked = value
      window.dispatchEvent(new CustomEvent("neuvo:scroll-lock", { detail: value }))
    }
    const context = gsap.context(() => {
      const approach = document.querySelector<HTMLElement>(".ys-page #approach")
      if (approach) ScrollTrigger.create({
        trigger: approach, pin: approach, start: "bottom bottom",
        end: () => `+=${window.innerHeight}`, pinSpacing: false,
        invalidateOnRefresh: true,
      })
      const panels = gsap.utils.toArray<HTMLElement>(".cap-slides__panel", root.current!)
      const images = gsap.utils.toArray<HTMLElement>(".cap-slides__foreground img", root.current!)
      gsap.set(panels.slice(1), { autoAlpha: 0 })
      gsap.set(images.slice(1), { autoAlpha: 0 })
      const leave = (direction: number) => {
        observer.disable()
        lock(false)
        const pin = trigger.current!
        window.scrollTo({ top: direction > 0 ? pin.end + 3 : pin.start - 3, behavior: "instant" })
      }
      const change = (index: number, instant = false) => {
        if (busy && instant) transition?.progress(1)
        if (busy) return
        if (index < 0 || index >= slides.length) { leave(index < 0 ? -1 : 1); return }
        if (index === current) return
        busy = true
        const direction = index > current ? 1 : -1
        const outgoing = panels[current]
        const incoming = panels[index]
        gsap.set(incoming, { autoAlpha: 1, zIndex: 2 })
        gsap.set(outgoing, { zIndex: 1 })
        gsap.set(images[index], { autoAlpha: 1, zIndex: 2 })
        gsap.set(images[current], { zIndex: 1 })
        transition = gsap.timeline({ defaults: { duration: instant ? 0 : .9, ease: "expo.inOut" }, onComplete: () => {
          gsap.set(outgoing, { autoAlpha: 0 })
          gsap.set(images[current], { autoAlpha: 0 })
          current = index
          busy = false
        } })
          .fromTo(incoming.querySelector(".cap-slides__outer"), { xPercent: 100 * direction }, { xPercent: 0 }, 0)
          .fromTo(incoming.querySelector(".cap-slides__inner"), { xPercent: -100 * direction }, { xPercent: 0 }, 0)
          .fromTo(incoming.querySelector("h3"), { xPercent: -12 * direction, yPercent: 16, autoAlpha: 0 }, { xPercent: 0, yPercent: 0, autoAlpha: 1 }, 0)
          .to(outgoing.querySelector("h3"), { xPercent: 12 * direction, autoAlpha: 0, duration: instant ? 0 : .3 }, 0)
          .fromTo(incoming.querySelector(".cap-slides__back-image"), { scale: 1.12, xPercent: -3 * direction }, { scale: 1, xPercent: 0 }, 0)
          .fromTo(images[index], { xPercent: 105 * direction, scale: 1.08 }, { xPercent: 0, scale: 1 }, 0)
          .to(images[current], { xPercent: -105 * direction, scale: .98 }, 0)
          .fromTo(incoming.querySelectorAll('.cap-slides__copy > *'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: instant ? 0 : .55, stagger: instant ? 0 : .07, ease: 'power3.out' }, instant ? 0 : .25)
        setActive(index)
      }
      goTo.current = change
      observer = Observer.create({
        target: window, type: "wheel,touch", preventDefault: true,
        wheelSpeed: -1, tolerance: 15, onStopDelay: 0.2, ignore: '.v2-nav,[role="dialog"],.site-talk-link',
        onStop: () => { armed = true },
        onUp: () => { if (armed && !busy) { armed = false; change(current + 1) } },
        onDown: () => { if (armed && !busy) { armed = false; change(current - 1) } },
      })
      observer.disable()
      const enter = (self: ScrollTrigger) => {
        if (locked) return
        armed = true
        lock(true)
        window.scrollTo({ top: self.start + 1, behavior: "instant" })
        observer.enable()
      }
      // Hold the artwork underneath Works independently of gesture capture.
      ScrollTrigger.create({
        trigger: stage.current, pin: stage.current, start: "top top", end: () => `+=${window.innerHeight}`,
        pinSpacing: false, invalidateOnRefresh: true,
      })
      trigger.current = ScrollTrigger.create({
        trigger: stage.current, start: "top top", end: "+=64",
        onEnter: enter, onEnterBack: enter,
        onLeave: () => { observer.disable(); lock(false) },
        onLeaveBack: () => { observer.disable(); lock(false) },
      })
    }, root)
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => {
      clearTimeout(timer)
      transition?.kill()
      observer?.kill()
      if (locked) lock(false)
      trigger.current = null
      goTo.current = () => {}
      context.revert()
    }
  }, [reduced])

  const navigate = (index: number, instant = false) => goTo.current(index, instant)

  return <section id="capabilities" className="cap-slides" ref={root} data-reduced={reduced} aria-label="Our capabilities" tabIndex={reduced ? undefined : 0} onKeyDown={event => {
    if (event.target !== event.currentTarget || reduced) return
    if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault()
      navigate(event.key === "Home" ? 0 : event.key === "End" ? slides.length - 1 : active + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1), true)
    }
  }}>
    <div className="cap-slides__stage" ref={stage} data-active={active}>
      <p className="cap-slides__eyebrow"><SiteText id="062e6ba40575" value={"The way we work "} source="components/why-us/CapabilitiesSlides.tsx"/><span><SiteText id="ec2cd0b3f7f5" value={"Five shared standards"} source="components/why-us/CapabilitiesSlides.tsx"/></span></p>
      <div className="cap-slides__panels">
        {slides.map((slide, index) => <article className="cap-slides__panel" key={slide.image} aria-hidden={!reduced && active !== index}>
          <div className="cap-slides__outer"><div className="cap-slides__inner"><div className="cap-slides__composition">
            <div className="cap-slides__word-anchor"><h3><SiteText id="7ab29e0b0a54" value={slide.label.replace(".", "").toUpperCase()} source="components/why-us/CapabilitiesSlides.tsx"/></h3></div>
            <figure><SiteElement cmsInstance={slide.image} component={Image} cmsId="a7dbd7714682" cmsSource="components/why-us/CapabilitiesSlides.tsx" className="cap-slides__back-image" src={`/why-us/assets/capability-${slides[(index + 1) % slides.length].image}.webp`} alt={`${slide.title}: studio artwork`} width={1536} height={1024} sizes="66vw" /></figure>
            <div className="cap-slides__copy"><span><SiteText id="b8dcbe845401" value={"0"} source="components/why-us/CapabilitiesSlides.tsx"/>{index + 1} <SiteText id="14922b38cc5c" value={" / "} source="components/why-us/CapabilitiesSlides.tsx"/><SiteText id="3a8a0bb9fc90" value={slide.title} source="components/why-us/CapabilitiesSlides.tsx"/></span><p><SiteText id="aeea88684e62" value={slide.text} source="components/why-us/CapabilitiesSlides.tsx"/></p><p className="cap-slides__detail"><SiteText id="30fc8f4f4f4a" value={notes[index]} source="components/why-us/CapabilitiesSlides.tsx"/></p></div>
          </div></div></div>
        </article>)}
      </div>
      {!reduced && <div className="cap-slides__foreground" aria-hidden="true">{slides.map(slide => <SiteElement component={Image} cmsId="8db873a88d4a" cmsSource="components/why-us/CapabilitiesSlides.tsx" key={slide.image} src={`/why-us/assets/capability-${slide.image}.webp`} alt="" width={1536} height={1024} sizes="74vw" />)}</div>}
      {!reduced && <nav className="cap-slides__navigation" aria-label="Capability slides">
        <span className="cap-slides__count" aria-live="polite"><SiteText id="d9000ec7e819" value={"0"} source="components/why-us/CapabilitiesSlides.tsx"/>{active + 1}<small> <SiteText id="19490e34fa28" value={" / 05"} source="components/why-us/CapabilitiesSlides.tsx"/></small></span>
        <div><button onClick={event => navigate(active - 1, event.detail === 0)} disabled={active === 0} aria-label="Previous capability"><ArrowLeft size={20} /></button><button onClick={event => navigate(active + 1, event.detail === 0)} disabled={active === slides.length - 1} aria-label="Next capability"><ArrowRight size={20} /></button></div>
        <span className="cap-slides__hint"><SiteText id="f2cf9d5f65c1" value={"Scroll / swipe to explore"} source="components/why-us/CapabilitiesSlides.tsx"/></span>
      </nav>}
    </div>
  </section>
}
