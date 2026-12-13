'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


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
  <header className="story-intro__header"><SiteElement component={Link} cmsId="27ec1e8990c7" cmsSource="components/story/StoryHero.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="75bbebfad0fe" cmsSource="components/story/StoryHero.tsx" src="/images/hero/neuvo-logo.svg" width={140} height={42} alt="Neuvo Haus" priority /></SiteElement></header>
  <div className="story-intro__layout">
   <StoryReveal className="story-intro__copy">
    <p className="story-kicker"><SiteText id="515602a5d314" value={"01 / The studio"} source="components/story/StoryHero.tsx"/></p>
    <h1 id="story-title"><SiteText id="e5eee1d6adaa" value={"Different minds."} source="components/story/StoryHero.tsx"/><br /><span><SiteText id="9f673a332fe8" value={"Shared instinct."} source="components/story/StoryHero.tsx"/></span></h1>
    <p className="story-intro__description"><SiteText id="edb4a07bbb8a" value={"We’re Neuvo Haus. An independent studio connecting the way a brand thinks, looks, and works."} source="components/story/StoryHero.tsx"/></p>
    <SiteElement component={"a"} cmsId="3a1cb8c59862" cmsSource="components/story/StoryHero.tsx" className="story-text-link" href="#founder-introduction"><SiteText id="3db8266b4e90" value={"Meet the people "} source="components/story/StoryHero.tsx"/><ArrowDownRight size={22} aria-hidden="true" /></SiteElement>
   </StoryReveal>
   <motion.div className="story-intro__sculpture" style={{y:reduced?0:drift,rotate:reduced?0:rotate}}>
    <HeroScene modelOnly />
    <span className="story-intro__art-label"><SiteText id="7b586582957b" value={"Three perspectives."} source="components/story/StoryHero.tsx"/><br /><SiteText id="e5723786b23a" value={"One considered outcome."} source="components/story/StoryHero.tsx"/></span>
   </motion.div>
  </div>
  <div className="story-intro__bottom"><p><SiteText id="bf3eff57171a" value={"A shared curiosity."} source="components/story/StoryHero.tsx"/><br /><SiteText id="95f007b39339" value={"A belief in making things matter."} source="components/story/StoryHero.tsx"/></p><p><SiteText id="ff9c07d6db42" value={"Strategy. Design. Technology."} source="components/story/StoryHero.tsx"/><br /><SiteElement component={Link} cmsId="0b6e9c71df07" cmsSource="components/story/StoryHero.tsx" href="/work"><SiteText id="6c2aa3c6f28a" value={"See what that looks like "} source="components/story/StoryHero.tsx"/><ArrowUpRight size={16} aria-hidden="true" /></SiteElement></p></div>
 </section>
}
