"use client"

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Mouse } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { HeroImageTrail } from '@/components/hero/HeroImageTrail'
import { HeroShapesV2 } from '@/components/hero/HeroShapesV2'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useAppStore } from '@/lib/store'
import './hero-v2.css'

const words=['People','Emotions','Brands','Stories','Ideas']
export function Hero() {
 const section=useRef<HTMLElement>(null)
 const [index,setIndex]=useState(0)
 const reduced=useReducedMotion()
 const isLoading=useAppStore(s=>s.isLoading)
 useEffect(()=>{
  if(reduced || isLoading || !section.current) return
  let visible=true
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
  observer.observe(section.current)
  const timer=setInterval(()=>{if(visible && !document.hidden) setIndex(i=>(i+1)%words.length)},2800)
  return ()=>{clearInterval(timer);observer.disconnect()}
 },[reduced,isLoading])
 return <section id="hero" className="hero-v2" ref={section} data-ready={!isLoading} aria-label="Neuvo — we design what moves people">
  <div className="hero-v2__backdrop" aria-hidden="true"><div className="hero-dot-grid"/></div>
  <HeroImageTrail hostRef={section}/>
  <header className="hero-v2__top"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></Link><Link className="hero-v2__hello" href="/contact" data-cursor-label="Hello">Say Hello</Link></header>
  <div className="hero-v2__layout"><div className="hero-v2__copy">
   <h1 aria-label="We design what moves people"><span className="hero-v2__line"><span className="hero-v2__word" style={{animationDelay:'.2s'}}>We</span>{' '}<span className="hero-v2__word" style={{animationDelay:'.34s'}}>Design</span></span><span className="hero-v2__line"><span className="hero-v2__word" style={{animationDelay:'.48s'}}>What</span>{' '}<span className="hero-v2__word" style={{animationDelay:'.62s'}}>Moves</span></span><span className="hero-v2__line hero-v2__rotating" aria-hidden="true"><AnimatePresence mode="wait" initial={false}><motion.em key={index} initial={{opacity:reduced?1:0,transform:reduced?'none':'translateY(10px)'}} animate={{opacity:1,transform:'translateY(0)'}} exit={{opacity:0,transform:reduced?'none':'translateY(-10px)'}} transition={{duration:reduced?0:.35,ease:[.23,1,.32,1]}}>{words[index]}</motion.em></AnimatePresence></span></h1>
   <div className="hero-v2__rule"/>
   <a className="hero-v2__cta" href="#works" data-cursor-label="Explore"><span className="hero-v2__cta-label">Explore our work</span><span className="hero-v2__cta-icon" aria-hidden="true"><ArrowRight size={20}/><ArrowRight size={20}/></span></a>
  </div><div className="hero-v2__side"><HeroShapesV2/><a className="hero-v2__scroll" href="#showreel"><Mouse size={22} strokeWidth={1.2}/><span>Scroll Down</span></a></div></div>
 </section>
}
