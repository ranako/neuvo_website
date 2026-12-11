'use client'
import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDownRight, Target, PanelsTopLeft, Code2, Smartphone, PenTool } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { ContactCursor } from '@/components/contact/ContactCursor'
import { ContactHeroMark } from '@/components/contact/ContactPageMotion'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { WorkExhibition } from './WorkExhibition'
import './work-gallery.css'
import './work-programmes.css'
const icons=[Target,PanelsTopLeft,Code2,Smartphone,PenTool]
function WorkRoute({className=''}:{className?:string}) {
 const path='M2 20C52 20 70 4 116 4S182 36 236 20S310 4 356 20S432 36 478 20'
 return <svg className={`work-route ${className}`} viewBox="0 0 480 40" fill="none" aria-hidden="true"><path className="work-route__base" d={path}/><path className="work-route__ink" d={path} pathLength={1}/><circle cx="2" cy="20" r="2"/><circle cx="478" cy="20" r="2"/></svg>
}
export function WorkGallery() {
 const root=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.from('.work-hero__copy > *, .work-hero__aside > *',{y:28,opacity:0,duration:.8,stagger:.08,ease:'power3.out',clearProps:'transform,opacity'})
   gsap.fromTo('.work-hero .work-route__ink',{strokeDashoffset:1},{strokeDashoffset:0,duration:1.4,delay:.4,ease:'power2.inOut'})
   gsap.from('.work-hero__disciplines a',{y:16,opacity:0,duration:.6,stagger:.05,delay:.3,ease:'power3.out',clearProps:'transform,opacity'})
  },root)
  return()=>media.revert()
 },[])
 return <div ref={root} className="work-gallery work-gallery--programmes"><ContactCursor variant="work" />
  <section className="work-hero" aria-labelledby="work-heading">
   <header className="work-hero__brand"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></Link></header>
   <div className="work-hero__copy"><p>Neuvo Haus / The work index</p><h1 id="work-heading">A body<br />of <span>work.</span></h1><p className="work-hero__edition">Identity. Interaction. A little instinct.</p></div>
   <ContactHeroMark />
   <div className="work-hero__aside"><span>A shared point of view</span><p>Built from curiosity.<br /><em>Made with intent.</em></p><p className="work-hero__description">Brand identities, interfaces and digital places. Different ways to bring a clear idea into the world.</p><a href="#branding">Explore the collection <ArrowDownRight size={18} /></a></div>
   <nav className="work-hero__disciplines" aria-label="Explore work by programme"><p><span>Five disciplines. Find your direction.</span><WorkRoute /></p><div>{WORK_PROGRAMMES.map((category,index)=>{const Icon=icons[index];return <a href={`#${category.id}`} key={category.id}><span>0{index+1}</span><Icon size={17} aria-hidden="true" /><span>{category.short}</span><ArrowDownRight size={15} aria-hidden="true" /></a>})}</div></nav>
  </section>
  <WorkExhibition />
 </div>
}
