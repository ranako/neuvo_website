"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import localFont from 'next/font/local'
import { ArrowUpRight } from 'lucide-react'
import { HeroScene } from '@/components/hero/HeroScene'
import { useAppStore } from '@/lib/store'
import './hero-v2.css'

const manrope = localFont({
  src: [
    { path: '../../app/fonts/manrope.woff2', weight: '400' },
    { path: '../../app/fonts/manrope.woff2', weight: '500' },
    { path: '../../app/fonts/manrope.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-hero-editorial',
})

export function Hero() {
 const section = useRef<HTMLElement>(null)
 const isLoading = useAppStore(s => s.isLoading)
 return <section id="hero" className={`hero-v2 hero-v2--editorial ${manrope.variable}`} ref={section} data-ready={!isLoading} aria-label="Neuvo — design with feeling">
  <HeroScene />
  <header className="hero-v2__top"><SiteElement component={Link} cmsId="279d2eb94aca" cmsSource="components/sections/Hero.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="cb03a802ae8f" cmsSource="components/sections/Hero.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></SiteElement></header>
  <div className="hero-v2__editorial-copy">
   <p className="hero-v2__eyebrow"><SiteText id="7a39b4507853" value={"Strategy meets instinct."} source="components/sections/Hero.tsx"/></p>
   <h1><span><SiteText id="da0a5085bfb0" value={"Design."} source="components/sections/Hero.tsx"/></span><span><SiteText id="681775467e8b" value={"With feeling."} source="components/sections/Hero.tsx"/></span></h1>
   <p className="hero-v2__intro"><SiteText id="5f8323c53f4a" value={"Distinctive brands."} source="components/sections/Hero.tsx"/><br /><SiteText id="dd4435520d1d" value={"Thoughtful digital experiences."} source="components/sections/Hero.tsx"/></p>
   <SiteElement component={Link} cmsId="389747298ffa" cmsSource="components/sections/Hero.tsx" className="hero-v2__work-link" href="/work" data-fluid-work="true" data-cursor-label="Explore"><span><SiteText id="790425a396c7" value={"Explore our work"} source="components/sections/Hero.tsx"/></span><span className="hero-v2__cta-icon" aria-hidden="true"><ArrowUpRight size={20} /></span></SiteElement>
  </div>
  <div className="hero-v2__studio-note">
   <p className="hero-v2__eyebrow"><SiteText id="0e1f5528aca3" value={"Neuvo Haus / Independent creative studio"} source="components/sections/Hero.tsx"/></p>
   <p className="hero-v2__statement"><SiteText id="d7b43d260ec9" value={"Made to mean"} source="components/sections/Hero.tsx"/><br /><SiteText id="0ceab6e3dcca" value={"something."} source="components/sections/Hero.tsx"/></p>
   <p><SiteText id="39d0c713d905" value={"We connect strategy, identity and technology"} source="components/sections/Hero.tsx"/><br /><SiteText id="7aa5fe5067ca" value={"to turn a good idea into a lasting impression."} source="components/sections/Hero.tsx"/></p>
  </div>
  <div className="hero-v2__disciplines">
   <p className="hero-v2__eyebrow"><SiteText id="18630db60cd8" value={"From identity to interaction"} source="components/sections/Hero.tsx"/></p>
   <p><SiteText id="74d693abb349" value={"Brand identities."} source="components/sections/Hero.tsx"/><br /><SiteText id="e7a0b3c91aba" value={"Digital experiences."} source="components/sections/Hero.tsx"/><br /><SiteText id="8839e63364fb" value={"Ideas in motion."} source="components/sections/Hero.tsx"/></p>
  </div>
 </section>
}
