
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import Link from 'next/link'
import Image from 'next/image'
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ContactHeroMark } from '@/components/contact/ContactPageMotion'
import { brandLogo } from './data'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.why-hero__intro > *, .why-hero__aside > *, .why-hero__foot > *', {
        y: 24, opacity: 0, duration: .75, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity',
      })
    }, root)
    return () => media.revert()
  }, [])
  return <section className="hero why-hero" id="top" ref={root} aria-labelledby="why-hero-title">
    <header className="site-header section-shell">
      <SiteElement component={Link} cmsId="dc774be05f17" cmsSource="components/why-us/Hero.tsx" aria-label="Neuvo Haus home" className="brand" href="/"><SiteElement component={Image} cmsId="cb6495bff32f" cmsSource="components/why-us/Hero.tsx" alt="Neuvo Haus" src={brandLogo} width={140} height={60} priority /></SiteElement>
    </header>
    <div className="why-hero__intro">
      <p className="why-hero__label"><SiteText id="f75d8a76ceeb" value={"Why Neuvo / A shared standard"} source="components/why-us/Hero.tsx"/></p>
      <h1 id="why-hero-title"><SiteText id="13322c4e81f3" value={"Built on trust."} source="components/why-us/Hero.tsx"/><span><SiteText id="40bfd8f5f76b" value={"Designed for impact."} source="components/why-us/Hero.tsx"/></span></h1>
    </div>
    <ContactHeroMark />
    <div className="why-hero__aside">
      <p><SiteText id="63faaa062bdf" value={"Clear thinking."} source="components/why-us/Hero.tsx"/><br /><SiteText id="eaaba2c2c2bf" value={"Careful making."} source="components/why-us/Hero.tsx"/><br /><span><SiteText id="5a7a1d97bf46" value={"One connected team."} source="components/why-us/Hero.tsx"/></span></p>
      <p className="why-hero__detail"><SiteText id="89e3c0539d56" value={"From the first conversation to the final detail, your ambition stays at the centre."} source="components/why-us/Hero.tsx"/></p>
      <SiteElement component={Link} cmsId="a2433834c7a1" cmsSource="components/why-us/Hero.tsx" href="#approach" className="why-hero__link"><SiteText id="2dab2431e3e6" value={"See how we work "} source="components/why-us/Hero.tsx"/><span aria-hidden="true"><SiteText id="42fedf9cb652" value={"↘"} source="components/why-us/Hero.tsx"/></span></SiteElement>
    </div>
    <div className="why-hero__foot">
      <p><SiteText id="13e11f2e31fd" value={"Independent minds."} source="components/why-us/Hero.tsx"/><br /><SiteText id="223e94703e53" value={"A collective point of view."} source="components/why-us/Hero.tsx"/></p>
      <span><SiteText id="71067073ac21" value={"Strategy / Design / Technology"} source="components/why-us/Hero.tsx"/></span>
      <SiteElement component={Link} cmsId="7f6ea98743d8" cmsSource="components/why-us/Hero.tsx" href="/contact"><SiteText id="84b662ca5298" value={"Good work starts with a conversation "} source="components/why-us/Hero.tsx"/><span aria-hidden="true"><SiteText id="ec54670269a0" value={"↗"} source="components/why-us/Hero.tsx"/></span></SiteElement>
    </div>
  </section>
}
