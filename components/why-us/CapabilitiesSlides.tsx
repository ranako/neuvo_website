"use client"

import { useEffect, useRef, useState } from "react"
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

// Alternative to Capabilities.tsx: the layered horizontal-wipe reference,
// scoped to a pinned section so the rest of the page keeps native scrolling.
export function CapabilitiesSlides() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const goTo = useRef<(index: number) => void>(() => {})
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
      const change = (index: number) => {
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
        transition = gsap.timeline({ defaults: { duration: 0.9, ease: "expo.inOut" }, onComplete: () => {
          gsap.set(outgoing, { autoAlpha: 0 })
          gsap.set(images[current], { autoAlpha: 0 })
          current = index
          busy = false
        } })
          .fromTo(incoming.querySelector(".cap-slides__outer"), { xPercent: 100 * direction }, { xPercent: 0 }, 0)
          .fromTo(incoming.querySelector(".cap-slides__inner"), { xPercent: -100 * direction }, { xPercent: 0 }, 0)
          .fromTo(incoming.querySelector("h3"), { xPercent: -30 * direction, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1 }, 0)
          .to(outgoing.querySelector("h3"), { xPercent: 30 * direction, autoAlpha: 0, duration: 0.3 }, 0)
          .fromTo(incoming.querySelector(".cap-slides__back-image"), { scale: 1.6 }, { scale: 1 }, 0)
          .fromTo(images[index], { xPercent: 125 * direction, scaleX: 1.5, scaleY: 1.3 }, { xPercent: 0, scaleX: 1, scaleY: 1 }, 0)
          .to(images[current], { xPercent: -125 * direction, scaleX: 1.5, scaleY: 1.3 }, 0)
        setActive(index)
      }
      goTo.current = change
      observer = Observer.create({
        target: window, type: "wheel,touch", preventDefault: true,
        wheelSpeed: -1, tolerance: 15, onStopDelay: 0.2,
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

  const navigate = (index: number) => goTo.current(index)

  return <section id="capabilities" className="cap-slides" ref={root} data-reduced={reduced} aria-label="Incredible devs you can count on" tabIndex={reduced ? undefined : 0} onKeyDown={event => {
    if (event.target !== event.currentTarget || reduced) return
    if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault()
      navigate(event.key === "Home" ? 0 : event.key === "End" ? slides.length - 1 : active + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1))
    }
  }}>
    <header className="cap-slides__intro"><h2>Incredible devs<br /><span>you can count on.</span></h2><p>We step in on high-stakes projects where execution can’t fail, from rebrands and marketing campaigns to product launches.</p></header>
    <div className="cap-slides__stage" ref={stage}>
      <div className="cap-slides__panels">
        {slides.map((slide, index) => <article className="cap-slides__panel" key={slide.image} aria-hidden={!reduced && active !== index}>
          <div className="cap-slides__outer"><div className="cap-slides__inner"><div className="cap-slides__composition">
            <h3>{slide.label.replace(".", "").toUpperCase()}</h3>
            <figure><img className="cap-slides__back-image" src={`/why-us/assets/capability-${slides[(index + 1) % slides.length].image}.webp`} alt={`${slide.title}: studio artwork`} width={1536} height={1024} /></figure>
            <div className="cap-slides__copy"><span>0{index + 1} / {slide.title}</span><p>{slide.text}</p></div>
          </div></div></div>
        </article>)}
      </div>
      {!reduced && <div className="cap-slides__foreground" aria-hidden="true">{slides.map(slide => <img key={slide.image} src={`/why-us/assets/capability-${slide.image}.webp`} alt="" width={1536} height={1024} />)}</div>}
      {!reduced && <nav className="cap-slides__navigation" aria-label="Capability slides">
        <span className="cap-slides__count" aria-live="polite">0{active + 1}<small> / 05</small></span>
        <div><button onClick={() => navigate(active - 1)} disabled={active === 0} aria-label="Previous capability"><ArrowLeft size={20} /></button><button onClick={() => navigate(active + 1)} disabled={active === slides.length - 1} aria-label="Next capability"><ArrowRight size={20} /></button></div>
        <span className="cap-slides__hint">Scroll / swipe to explore</span>
      </nav>}
    </div>
  </section>
}
