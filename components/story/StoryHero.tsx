'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDownRight, ArrowUpRight } from '@phosphor-icons/react'
import { StoryReveal } from './StoryReveal'
import { HeroScene } from '@/components/hero/HeroScene'

export function StoryHero() {
 const section=useRef<HTMLElement>(null)
 const reduced=useReducedMotion()
 const {scrollYProgress}=useScroll({target:section,offset:['start start','end start']})
 const drift=useTransform(scrollYProgress,[0,1],[0,90])
 const rotate=useTransform(scrollYProgress,[0,1],[0,12])
 return <section ref={section} className="story-hero story-intro" aria-labelledby="story-title">
  <header className="story-intro__header"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" width={140} height={42} alt="Neuvo Haus" priority /></Link></header>
  <div className="story-intro__layout">
   <StoryReveal className="story-intro__copy">
    <p className="story-kicker">01 / The studio</p>
    <h1 id="story-title">Different minds.<br /><span>Shared instinct.</span></h1>
    <p className="story-intro__description">We’re Neuvo Haus. An independent studio connecting the way a brand thinks, looks, and works.</p>
    <a className="story-text-link" href="#founder-introduction">Meet the people <ArrowDownRight size={22} aria-hidden="true" /></a>
   </StoryReveal>
   <motion.div className="story-intro__sculpture" style={{y:reduced?0:drift,rotate:reduced?0:rotate}}>
    <HeroScene modelOnly />
    <span className="story-intro__art-label">Three perspectives.<br />One considered outcome.</span>
   </motion.div>
  </div>
  <div className="story-intro__bottom"><p>A shared curiosity.<br />A belief in making things matter.</p><p>Strategy. Design. Technology.<br /><Link href="/work">See what that looks like <ArrowUpRight size={16} aria-hidden="true" /></Link></p></div>
 </section>
}
