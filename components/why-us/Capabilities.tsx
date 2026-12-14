"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { FlexCarouselController, FlexCarouselItem } from "@/components/FlexCarousel"
import { useReducedMotion } from "@/hooks/useReducedMotion"
import "./capabilities.css"

const FlexCarousel = dynamic(() => import("@/components/FlexCarousel"), { ssr: false, loading: () => <div className="capability-flex__loading" role="status" aria-label="Loading capability gallery" /> })

const capabilities = [
  { title: "Start to Finish", short: "One connected team.", description: "One team from the first conversation to the final handover. Strategy, design, development, and launch stay connected.", image: "studio" },
  { title: "Speed", short: "Momentum, without shortcuts.", description: "Clear decisions, short feedback loops, and focused execution keep the work moving without losing the details.", image: "speed" },
  { title: "Experienced Pros", short: "People who own the work.", description: "Designers and developers who understand the brief, explain their decisions, and take responsibility for the work.", image: "pros" },
  { title: "Top Quality", short: "Considered down to the detail.", description: "Thoughtful typography, responsive layouts, and carefully tested interactions. The details matter because your audience notices them.", image: "quality" },
  { title: "Scale", short: "Built for what comes next.", description: "A flexible team and reusable systems that grow with your product, campaign, or next stage of business.", image: "scale" },
]

const items: FlexCarouselItem[] = capabilities.map(item => ({
  src: `/why-us/assets/capability-${item.image}.webp`,
  alt: `${item.title}: red and chrome studio sculpture`,
  title: item.title,
  subtitle: item.short,
}))

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLElement>(null)
  const controllerRef = useRef<FlexCarouselController | null>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const [active, setActive] = useState(0)
  const [unavailable, setUnavailable] = useState(false)
  const [ready, setReady] = useState(false)
  const reducedMotion = useReducedMotion()
  const fallback = reducedMotion || unavailable
  const onUnavailable = useCallback(() => setUnavailable(true), [])
  const onChange = useCallback((index: number) => setActive(index), [])
  const onReady = useCallback(() => controllerRef.current?.seek(triggerRef.current?.progress ?? 0), [])

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect() }
    }, { rootMargin: "100% 0px" })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!ready || fallback || !sectionRef.current || !stageRef.current) return
    gsap.registerPlugin(ScrollTrigger)
    const context = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        id: "capabilities-flex",
        trigger: sectionRef.current,
        pin: stageRef.current,
        start: "top top",
        end: () => `+=${window.innerHeight * 2.5}`,
        invalidateOnRefresh: true,
        onUpdate: self => controllerRef.current?.seek(self.progress),
        onRefresh: self => controllerRef.current?.seek(self.progress),
      })
      triggerRef.current = trigger
      gsap.to(headingRef.current, { y: -24, ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top top", end: () => `+=${window.innerHeight * 2.5}`, scrub: true } })
    }, sectionRef)
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => { window.clearTimeout(timer); triggerRef.current = null; context.revert() }
  }, [ready, fallback])

  return (
    <section id="capabilities" className="capability-flex" data-fallback={fallback} ref={sectionRef} aria-labelledby="capability-title">
      <div className="capability-flex__stage" ref={stageRef}>
        <header className="capability-flex__heading" ref={headingRef}>
          <h2 id="capability-title"><SiteText id="3a8b62199ba3" value={"Incredible devs"} source="components/why-us/Capabilities.tsx"/><br /><span><SiteText id="92b54aeb3de6" value={"you can count on."} source="components/why-us/Capabilities.tsx"/></span></h2>
          <p><SiteText id="b9a9eb1a33c9" value={"We step in on high-stakes projects where execution can’t fail, from rebrands and marketing campaigns to product launches."} source="components/why-us/Capabilities.tsx"/></p>
        </header>
        {fallback ? (
          <div className="capability-flex__fallback">
            {capabilities.map((item, index) => (
              <article key={item.image}>
                <SiteElement cmsInstance={item.image} component={"img"} cmsId="7d9cdb4e72c6" cmsSource="components/why-us/Capabilities.tsx" src={items[index].src} alt={items[index].alt} width={1536} height={1024} loading="lazy" />
                <div><h3><SiteText id="e53fbbe9c0a4" value={item.title} source="components/why-us/Capabilities.tsx"/></h3><p><SiteText id="af1a7672e1fc" value={item.description} source="components/why-us/Capabilities.tsx"/></p></div>
              </article>
            ))}
          </div>
        ) : (
          <>
            <div className="capability-flex__canvas">
              {ready ? <FlexCarousel
                items={items}
                preset="liquid"
                intro="rise"
                cardHeight={0.5}
                gap={12}
                squeeze={0.2}
                focusOnClick
                captions
                fit="landscape"
                radius={0}
                lensWidth={0.74}
                lensHeight={1.18}
                tilt={62}
                roundness={1}
                bend={0.34}
                reach={0.38}
                curl="twist"
                dispersion={0.45}
                liquid={0}
                followCursor={false}
                autoplay={false}
                interval={4}
                captureWheel
                controllerRef={controllerRef}
                onChange={onChange}
                onUnavailable={onUnavailable}
                onReady={onReady}
                ariaLabel="Capabilities carousel"
                describedBy="capability-active-description"
                className="capability-flex__renderer"
              /> : <div className="capability-flex__loading" role="status" aria-label="Loading capability gallery" />}
            </div>
            <div className="capability-flex__bottom">
              <button type="button" aria-label="Previous capability" onClick={() => controllerRef.current?.previous()}><ChevronLeft size={18} strokeWidth={1.5} /></button>
              <p id="capability-active-description"><SiteText id="0e32c50cfcb0" value={capabilities[active].description} source="components/why-us/Capabilities.tsx"/></p>
              <button type="button" aria-label="Next capability" onClick={() => controllerRef.current?.next()}><ChevronRight size={18} strokeWidth={1.5} /></button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
