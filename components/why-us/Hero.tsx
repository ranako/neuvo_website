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
      <Link aria-label="Neuvo Haus home" className="brand" href="/"><Image alt="Neuvo Haus" src={brandLogo} width={140} height={60} priority /></Link>
    </header>
    <div className="why-hero__intro">
      <p className="why-hero__label">Why Neuvo / A shared standard</p>
      <h1 id="why-hero-title">Built on trust.<span>Designed for impact.</span></h1>
    </div>
    <ContactHeroMark />
    <div className="why-hero__aside">
      <p>Clear thinking.<br />Careful making.<br /><span>One connected team.</span></p>
      <p className="why-hero__detail">From the first conversation to the final detail, your ambition stays at the centre.</p>
      <Link href="#approach" className="why-hero__link">See how we work <span aria-hidden="true">↘</span></Link>
    </div>
    <div className="why-hero__foot">
      <p>Independent minds.<br />A collective point of view.</p>
      <span>Strategy / Design / Technology</span>
      <Link href="/contact">Good work starts with a conversation <span aria-hidden="true">↗</span></Link>
    </div>
  </section>
}
