"use client"

import { useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { BrandingShowcase } from './BrandingShowcase'

import type { ServiceData } from './service-data'
import { ServiceHeroArt } from './ServiceHeroArt'
import { ServiceCursor } from './ServiceCursor'
type Tab = 'Capabilities' | 'Process' | 'Industries'

export function ServicePage({ service }: { service: ServiceData }) {
  const { content, benefits, faqs } = service
  const root = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab>('Capabilities')
  const [bottomTab, setBottomTab] = useState('Services')
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    if (!root.current) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-brand-reveal]').forEach(el => {
          gsap.from(el, { autoAlpha: 0, y: 26, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 91%', once: true } })
        })
        gsap.to('.brand-hero__art', { yPercent: 18, rotation: -4, ease: 'none', scrollTrigger: { trigger: '.brand-hero', start: 'top top', end: 'bottom top', scrub: .7 } })
        gsap.utils.toArray<HTMLElement>('.brand-study__image').forEach(el => {
          gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: .8 } })
        })
      }, root)
      return () => ctx.revert()
    })
    const refresh = () => ScrollTrigger.refresh()
    let mounted = true
    document.fonts.ready.then(() => { if (mounted) refresh() })
    return () => { mounted = false; media.revert() }
  }, [service.slug])

  const scrollCards = (direction: number) => rail.current?.scrollBy({ left: direction * (rail.current.clientWidth * .7), behavior: reduce ? 'instant' : 'smooth' })

  return <div className="brand-page" data-service={service.slug} ref={root}>
    <ServiceCursor service={service.slug} />
    <header className="brand-top" data-service-cursor-section="hero"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></Link><Link href="/contact">Let’s talk <ArrowUpRight size={18} /></Link></header>
    <section className="brand-hero brand-shell" data-service-cursor-section="hero">
      <div className="brand-hero__copy"><Link className="brand-back" href="/#system"><ArrowLeft size={15} /> Our system / {service.category}</Link><p className="brand-eyebrow" data-brand-reveal>{service.eyebrow}</p><h1 data-brand-reveal><em>Our</em>{service.heading}<span>{service.promise}</span></h1><p className="brand-hero__intro" data-brand-reveal>{service.intro}</p><Link href="/contact#schedule" className="brand-link" data-brand-reveal>{service.cta} <ArrowUpRight size={20} /></Link></div>
      <ServiceHeroArt kind={service.slug} />
      <div className="brand-hero__foot"><span>{service.title} by Neuvo Haus</span><a href="#brand-capabilities">Explore the possibilities <ArrowDown size={16} /></a></div>
    </section>

    <section data-service-cursor-section="capabilities" id="brand-capabilities" className="brand-shell brand-section">
      <div className="brand-section__top" data-brand-reveal><p>A clear direction.<br />The details to make it happen.</p></div>
      <div className="brand-tabs-row"><div className="brand-tabs" role="tablist" aria-label={`Explore our ${service.title} approach`}>{(Object.keys(content) as Tab[]).map(t => <button key={t} id={`brand-tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="brand-tabpanel" tabIndex={tab === t ? 0 : -1} onClick={() => { setTab(t); rail.current?.scrollTo({ left: 0 }) }} onKeyDown={e => { const keys = Object.keys(content) as Tab[]; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const next = keys[(keys.indexOf(t) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(next); document.getElementById(`brand-tab-${next}`)?.focus() } }}><span>{t}</span>{tab === t && <motion.i layoutId="brand-tab-indicator" transition={{ duration: reduce ? 0 : .22 }} />}</button>)}</div><div className="brand-arrows"><button aria-label="Previous cards" onClick={() => scrollCards(-1)}><ArrowLeft /></button><button aria-label="Next cards" onClick={() => scrollCards(1)}><ArrowRight /></button></div></div>
      <AnimatePresence mode="wait" initial={false}><motion.div key={tab} id="brand-tabpanel" role="tabpanel" aria-labelledby={`brand-tab-${tab}`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .12 }}><div className="brand-card-rail" ref={rail}>{content[tab].map(([meta, title, text]) => <article className="brand-cap-card" key={title} tabIndex={0}><span>{meta}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight aria-hidden="true" /></article>)}</div></motion.div></AnimatePresence>
    </section>

    <BrandingShowcase key={service.slug} slides={service.slides} heading={service.showcaseHeading} label={service.showcaseLabel} />

    <section data-service-cursor-section="studies" className="brand-shell brand-section"><div className="brand-section__heading" data-brand-reveal><div><h2>{service.studyHeading[0]}<br /><em>{service.studyHeading[1]}</em></h2></div><p>Selected visual explorations from our studio.<br />Concept work, showing the possibilities.</p></div>
      <div className="brand-studies"><article className="brand-study brand-study--wide"><div className="brand-study__media"><Image className="brand-study__image" src={service.slides[0].image} alt={service.slides[0].alt} fill sizes="(max-width: 700px) 100vw, 60vw" /></div><div className="brand-study__caption"><h3>{service.studyNames[0]}</h3><span>Visual language / Concept study</span></div></article><article className="brand-study brand-study--narrow"><div className="brand-study__media"><Image className="brand-study__image" src={service.slides[1].image} alt={service.slides[1].alt} fill sizes="(max-width: 700px) 100vw, 40vw" /><strong className="brand-study__type">{service.promise}</strong></div><div className="brand-study__caption"><h3>{service.studyNames[1]}</h3><span>Art direction / Concept study</span></div></article>
      {service.miniTitles.map((title,i) => <article className={`brand-mini brand-mini--${i}`} key={title} data-brand-reveal><span>NEUVO / VISUAL EXPERIMENT 0{i+1}</span><strong>{service.miniWords[i]}</strong><div><h3>{title}</h3><span>{service.miniLabels[i]}</span></div></article>)}</div>
    </section>

    <section data-service-cursor-section="benefits" className="brand-shell brand-section brand-benefits"><div className="brand-benefits__intro"><h2>{service.benefitHeading[0]}<br /><em>{service.benefitHeading[1]}</em></h2><Link className="brand-link" href="/contact">Find your direction <ArrowUpRight size={20} /></Link></div><div className="brand-benefits__grid">{benefits.map(([title,text],i) => <article key={title} data-brand-reveal><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>

    <section data-service-cursor-section="why" className="brand-shell brand-section brand-why"><p className="brand-eyebrow" data-brand-reveal>05 / Why Neuvo Haus</p><h2 data-brand-reveal>Small enough to care.<br /><em>Curious enough to go further.</em></h2><div className="brand-why__bottom"><Link className="brand-link" href="/why-us">Meet your creative partners <ArrowUpRight size={20} /></Link><p>You work with the people making the work. We bring strategy, design and technology into the same conversation, with clear feedback and care from the first question to the final file.</p></div></section>

    <section data-service-cursor-section="resources" className="brand-shell brand-section brand-resources"><div className="brand-tabs" role="group" aria-label={`${service.title} resources`}>{['Services','Insights','FAQ'].map(t => <button key={t} aria-pressed={bottomTab === t} onClick={() => setBottomTab(t)}><span>{t}</span>{bottomTab === t && <motion.i layoutId="brand-resource-indicator" transition={{ duration: reduce ? 0 : .22 }} />}</button>)}</div>
    <div className="brand-resources__body">{bottomTab === 'FAQ' ? <div className="brand-faq">{faqs.map(([q,a]) => <details key={q}><summary>{q}<Plus size={20} /></summary><p>{a}</p></details>)}</div> : <div className="brand-resource-grid">{(bottomTab === 'Services' ? service.services : service.insights).map(([title,text]) => <article key={title}><h3>{title}</h3><p>{text}</p>{bottomTab === 'Services' && <Link href="/contact#schedule">Let’s discuss it <ArrowUpRight size={17} /></Link>}</article>)}</div>}</div></section>
    <section data-service-cursor-section="closing" className="brand-closing brand-shell"><p data-brand-reveal>Your next chapter starts with a conversation.</p><Link href="/contact#schedule" data-brand-reveal>Let’s build<br /><em>{service.closing}</em><ArrowUpRight aria-hidden="true" /></Link><span>No perfect brief needed. Just a little ambition.</span></section>
  </div>
}
