"use client"
import { SiteText, SiteElement, useSiteCollections } from '@/components/studio/SiteContent'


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
import { projectLists } from '@/lib/studio/collections'
type Tab = 'Capabilities' | 'Process' | 'Industries'

export function ServicePage({ service }: { service: ServiceData }) {
  const { content, benefits } = service
  const collections = useSiteCollections()
  const publishedFaqs = collections?.faqs
  const faqs = publishedFaqs ? publishedFaqs.filter(faq=>!faq.archived&&faq.pages.includes('/services/'+service.slug)).map(faq=>[faq.question,faq.answer]) : service.faqs
  const { projects, programmes } = projectLists(collections)
  const programme = programmes.find(item => item.id === service.slug)
  const relatedSlugs = programme?.projects ?? ['olan-25-motion']
  const relatedProject = projects.find(project => project.featured && relatedSlugs.includes(project.slug))
    ?? projects.find(project => relatedSlugs.includes(project.slug))
  const source = 'components/services/BrandingPage.tsx'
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
    <header className="brand-top" data-service-cursor-section="hero"><SiteElement component={Link} cmsId="bb620c221e7b" cmsSource="components/services/BrandingPage.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="b5042defca8a" cmsSource="components/services/BrandingPage.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></SiteElement><SiteElement component={Link} cmsId="407fda29c14e" cmsSource="components/services/BrandingPage.tsx" href="/contact"><SiteText id="70caed7dae6b" value={"Let’s talk "} source="components/services/BrandingPage.tsx"/><ArrowUpRight size={18} /></SiteElement></header>
    <section className="brand-hero brand-shell" data-service-cursor-section="hero">
      <div className="brand-hero__copy"><SiteElement component={Link} cmsId="e6f5ec6b8910" cmsSource="components/services/BrandingPage.tsx" className="brand-back" href="/#system"><ArrowLeft size={15} /> <SiteText id="1f5ce90b83a2" value={" Our system / "} source="components/services/BrandingPage.tsx"/><SiteText id="eec44709fd89" value={service.category} source="components/services/BrandingPage.tsx"/></SiteElement><p className="brand-eyebrow" data-brand-reveal><SiteText id="085270e0524e" value={service.eyebrow} source="components/services/BrandingPage.tsx"/></p><h1 data-brand-reveal><em><SiteText id="38cde4840847" value={"Our"} source="components/services/BrandingPage.tsx"/></em><SiteText id="8d8664d2343e" value={service.heading} source="components/services/BrandingPage.tsx"/><span><SiteText id="a0e71f0f889c" value={service.promise} source="components/services/BrandingPage.tsx"/></span></h1><p className="brand-hero__intro" data-brand-reveal><SiteText id="83194d26bea5" value={service.intro} source="components/services/BrandingPage.tsx"/></p><SiteElement component={Link} cmsId="fee9ada78a16" cmsSource="components/services/BrandingPage.tsx" href="/contact#schedule" className="brand-link" data-brand-reveal><SiteText id="02ced7000811" value={service.cta} source="components/services/BrandingPage.tsx"/> <ArrowUpRight size={20} /></SiteElement></div>
      <ServiceHeroArt kind={service.slug} />
      <div className="brand-hero__foot"><span><SiteText id="3fd65da70b44" value={service.title} source="components/services/BrandingPage.tsx"/> <SiteText id="8374378162c0" value={" by Neuvo Haus"} source="components/services/BrandingPage.tsx"/></span><SiteElement component={"a"} cmsId="f0284b560320" cmsSource="components/services/BrandingPage.tsx" href="#brand-capabilities"><SiteText id="cebd09d0a61d" value={"Explore the possibilities "} source="components/services/BrandingPage.tsx"/><ArrowDown size={16} /></SiteElement></div>
    </section>

    <section data-service-cursor-section="capabilities" id="brand-capabilities" className="brand-shell brand-section">
      <div className="brand-section__top" data-brand-reveal><p role="heading" aria-level={2}><SiteText id="4a91d263a003" value={"A clear direction."} source="components/services/BrandingPage.tsx"/><br /><SiteText id="5ef88065f426" value={"The details to make it happen."} source="components/services/BrandingPage.tsx"/></p></div>
      <div className="brand-tabs-row"><div className="brand-tabs" role="tablist" aria-label={`Explore our ${service.title} approach`}>{(Object.keys(content) as Tab[]).map(t => <button key={t} id={`brand-tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="brand-tabpanel" tabIndex={tab === t ? 0 : -1} onClick={() => { setTab(t); rail.current?.scrollTo({ left: 0 }) }} onKeyDown={e => { const keys = Object.keys(content) as Tab[]; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const next = keys[(keys.indexOf(t) + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(next); document.getElementById(`brand-tab-${next}`)?.focus() } }}><span><SiteText id="67b7dd155046" value={t} source="components/services/BrandingPage.tsx"/></span>{tab === t && <motion.i layoutId="brand-tab-indicator" transition={{ duration: reduce ? 0 : .22 }} />}</button>)}</div><div className="brand-arrows"><button aria-label="Previous cards" onClick={() => scrollCards(-1)}><ArrowLeft /></button><button aria-label="Next cards" onClick={() => scrollCards(1)}><ArrowRight /></button></div></div>
      <AnimatePresence mode="wait" initial={false}><motion.div key={tab} id="brand-tabpanel" role="tabpanel" aria-labelledby={`brand-tab-${tab}`} initial={{ opacity: reduce ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .12 }}><div className="brand-card-rail" ref={rail}>{content[tab].map(([meta, title, text]) => <article className="brand-cap-card" key={title} tabIndex={0}><span><SiteText id="123cf5da75a2" value={meta} source="components/services/BrandingPage.tsx"/></span><div><h3><SiteText id="c690a35782fa" value={title} source="components/services/BrandingPage.tsx"/></h3><p><SiteText id="4a66a8a311b3" value={text} source="components/services/BrandingPage.tsx"/></p></div><ArrowUpRight aria-hidden="true" /></article>)}</div></motion.div></AnimatePresence>
    </section>

    <BrandingShowcase key={service.slug} slides={service.slides} heading={service.showcaseHeading} label={service.showcaseLabel} />

    <section data-service-cursor-section="studies" className="brand-shell brand-section"><div className="brand-section__heading" data-brand-reveal><div><h2><SiteText id="08e12cf18d40" value={service.studyHeading[0]} source="components/services/BrandingPage.tsx"/><br /><em><SiteText id="b3f75b7b105e" value={service.studyHeading[1]} source="components/services/BrandingPage.tsx"/></em></h2></div><p><SiteText id="9ddde1fdffb5" value={"Selected visual explorations from our studio."} source="components/services/BrandingPage.tsx"/><br /><SiteText id="bd2b63085f5f" value={"Concept work, showing the possibilities."} source="components/services/BrandingPage.tsx"/></p></div>
      <div className="brand-studies"><article className="brand-study brand-study--wide"><div className="brand-study__media"><SiteElement component={Image} cmsId="57950497efa2" cmsSource="components/services/BrandingPage.tsx" className="brand-study__image" src={service.slides[0].image} alt={service.slides[0].alt} fill sizes="(max-width: 700px) 100vw, 60vw" /></div><div className="brand-study__caption"><h3><SiteText id="0340826ad8bb" value={service.studyNames[0]} source="components/services/BrandingPage.tsx"/></h3><span><SiteText id="b2a8e082131c" value={"Visual language / Concept study"} source="components/services/BrandingPage.tsx"/></span></div></article><article className="brand-study brand-study--narrow"><div className="brand-study__media"><SiteElement component={Image} cmsId="a95998433a49" cmsSource="components/services/BrandingPage.tsx" className="brand-study__image" src={service.slides[1].image} alt={service.slides[1].alt} fill sizes="(max-width: 700px) 100vw, 40vw" /><strong className="brand-study__type"><SiteText id="5f58be5784c7" value={service.promise} source="components/services/BrandingPage.tsx"/></strong></div><div className="brand-study__caption"><h3><SiteText id="fac3177bad50" value={service.studyNames[1]} source="components/services/BrandingPage.tsx"/></h3><span><SiteText id="6fcfb0c73d2f" value={"Art direction / Concept study"} source="components/services/BrandingPage.tsx"/></span></div></article>
      {service.miniTitles.map((title,i) => <article className={`brand-mini brand-mini--${i}`} key={title} data-brand-reveal><span><SiteText id="2ddfbb825829" value={"NEUVO / VISUAL EXPERIMENT 0"} source="components/services/BrandingPage.tsx"/>{i+1}</span><strong><SiteText id="e2be18cfff09" value={service.miniWords[i]} source="components/services/BrandingPage.tsx"/></strong><div><h3><SiteText id="c5ad6df709d8" value={title} source="components/services/BrandingPage.tsx"/></h3><span><SiteText id="20e48de16b15" value={service.miniLabels[i]} source="components/services/BrandingPage.tsx"/></span></div></article>)}</div>
    </section>

    <section data-service-cursor-section="benefits" className="brand-shell brand-section brand-benefits"><div className="brand-benefits__intro"><h2><SiteText id="df1d0f011783" value={service.benefitHeading[0]} source="components/services/BrandingPage.tsx"/><br /><em><SiteText id="a3b498084322" value={service.benefitHeading[1]} source="components/services/BrandingPage.tsx"/></em></h2><SiteElement component={Link} cmsId="24c700bd546e" cmsSource="components/services/BrandingPage.tsx" className="brand-link" href="/contact"><SiteText id="5d5d031ff198" value={"Find your direction "} source="components/services/BrandingPage.tsx"/><ArrowUpRight size={20} /></SiteElement></div><div className="brand-benefits__grid">{benefits.map(([title,text],i) => <article key={title} data-brand-reveal><span><SiteText id="99a674eb2b6d" value={"0"} source="components/services/BrandingPage.tsx"/>{i+1}</span><h3><SiteText id="5c3b891211a0" value={title} source="components/services/BrandingPage.tsx"/></h3><p><SiteText id="0433cd5bae1a" value={text} source="components/services/BrandingPage.tsx"/></p></article>)}</div></section>

    <section data-service-cursor-section="why" className="brand-shell brand-section brand-why"><p className="brand-eyebrow" data-brand-reveal><SiteText id="f869f74262b2" value={"05 / Why Neuvo Haus"} source="components/services/BrandingPage.tsx"/></p><h2 data-brand-reveal><SiteText id="f79e2e63f662" value={"Small enough to care."} source="components/services/BrandingPage.tsx"/><br /><em><SiteText id="964c01439dc2" value={"Curious enough to go further."} source="components/services/BrandingPage.tsx"/></em></h2><div className="brand-why__bottom"><SiteElement component={Link} cmsId="1a7451e9d043" cmsSource="components/services/BrandingPage.tsx" className="brand-link" href="/why-us"><SiteText id="d6bed993080e" value={"Meet your creative partners "} source="components/services/BrandingPage.tsx"/><ArrowUpRight size={20} /></SiteElement><p><SiteText id="d58f57398ca2" value={"You work with the people making the work. We bring strategy, design and technology into the same conversation, with clear feedback and care from the first question to the final file."} source="components/services/BrandingPage.tsx"/></p></div></section>

    <section data-service-cursor-section="resources" className="brand-shell brand-section brand-resources"><div className="brand-tabs" role="group" aria-label={`${service.title} resources`}>{['Services','Insights','FAQ'].map(t => <button key={t} aria-pressed={bottomTab === t} onClick={() => setBottomTab(t)}><span><SiteText id="4340b77fe2ed" value={t} source="components/services/BrandingPage.tsx"/></span>{bottomTab === t && <motion.i layoutId="brand-resource-indicator" transition={{ duration: reduce ? 0 : .22 }} />}</button>)}</div>
    <div className="brand-resources__body">
      <div hidden={bottomTab !== 'FAQ'}>
        <div className="brand-faq">{faqs.map(([q,a]) => <details key={q}>
          <summary><SiteText id="c9bb4037f142" value={q} source={source}/><Plus size={20} aria-hidden="true"/></summary>
          <p><SiteText id="90515e0c39ab" value={a} source={source}/></p>
        </details>)}</div>
      </div>
      {bottomTab !== 'FAQ' && <div className="brand-resource-grid">{(bottomTab === 'Services' ? service.services : service.insights).map(([title,text]) => <article key={title}><h3><SiteText id="18534b3355cb" value={title} source={source}/></h3><p><SiteText id="d9243d4b4529" value={text} source={source}/></p>{bottomTab === 'Services' && <SiteElement cmsInstance={title} component={Link} cmsId="2d1b8db405b0" cmsSource={source} href="/contact#schedule"><SiteText id="a650252b06e4" value="Let’s discuss it " source={source}/><ArrowUpRight size={17} /></SiteElement>}</article>)}</div>}
    </div></section>
    <section data-service-cursor-section="closing" className="brand-closing brand-shell">
      <p data-brand-reveal><SiteText id="5e99d927319d" value="Your next chapter starts with a conversation." source={source}/></p>
      <SiteElement component={Link} cmsId="231b5ee1b9e6" cmsSource={source} href="/contact#schedule" data-brand-reveal>
        <SiteText id="29c9215788f0" value="Let’s build" source={source}/><br />
        <em><SiteText id="f668a0830274" value={service.closing} source={source}/></em>
        <ArrowUpRight aria-hidden="true" />
      </SiteElement>
      <span><SiteText id="ed92f08f802b" value="No perfect brief needed. Just a little ambition." source={source}/></span>
      <nav className="brand-closing__links" aria-label="Pricing and project examples">
        <SiteElement component={Link} cmsId="service-pricing-link" cmsSource={source} className="brand-link" href="/pricing">
          <SiteText id="service-pricing-label" value="View service pricing" source={source}/> <ArrowRight size={17} aria-hidden="true"/>
        </SiteElement>
        {relatedProject && <Link className="brand-link" href={`/work/${relatedProject.slug}`}>
          <SiteText id="service-case-study-label" value="Explore the project" source={source}/>{' · '}{relatedProject.title} <ArrowRight size={17} aria-hidden="true"/>
        </Link>}
        {programme && <Link className="brand-link" href={`/work/category/${programme.id}`}>
          <SiteText id="service-portfolio-label" value="See more project examples" source={source}/> <ArrowRight size={17} aria-hidden="true"/>
        </Link>}
      </nav>
    </section>
  </div>
}
