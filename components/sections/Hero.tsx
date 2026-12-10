"use client"

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Manrope } from 'next/font/google'
import { ArrowUpRight } from 'lucide-react'
import { HeroScene } from '@/components/hero/HeroScene'
import { useAppStore } from '@/lib/store'
import './hero-v2.css'

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-hero-editorial' })

export function Hero() {
 const section = useRef<HTMLElement>(null)
 const isLoading = useAppStore(s => s.isLoading)
 return <section id="hero" className={`hero-v2 hero-v2--editorial ${manrope.variable}`} ref={section} data-ready={!isLoading} aria-label="Neuvo — design with feeling">
  <HeroScene />
  <header className="hero-v2__top"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></Link></header>
  <div className="hero-v2__editorial-copy">
   <p className="hero-v2__eyebrow">Strategy meets instinct.</p>
   <h1><span>Design.</span><span>With feeling.</span></h1>
   <p className="hero-v2__intro">Distinctive brands.<br />Thoughtful digital experiences.</p>
   <Link className="hero-v2__work-link" href="/work" data-fluid-work="true" data-cursor-label="Explore"><span>Explore our work</span><span className="hero-v2__cta-icon" aria-hidden="true"><ArrowUpRight size={20} /></span></Link>
  </div>
  <div className="hero-v2__studio-note">
   <p className="hero-v2__eyebrow">Neuvo Haus / Independent creative studio</p>
   <p className="hero-v2__statement">Made to mean<br />something.</p>
   <p>We connect strategy, identity and technology<br />to turn a good idea into a lasting impression.</p>
  </div>
  <div className="hero-v2__disciplines">
   <p className="hero-v2__eyebrow">From identity to interaction</p>
   <p>Brand identities.<br />Digital experiences.<br />Ideas in motion.</p>
  </div>
 </section>
}
