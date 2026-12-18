'use client'
import { SiteText, SiteElement, useSiteValue } from '@/components/studio/SiteContent'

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
 const heading=useSiteValue('work-gallery-index-title','A body of work.','components/work/WorkGallery.tsx')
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
   <header className="work-hero__brand"><SiteElement component={Link} cmsId="76ea40fc08a0" cmsSource="components/work/WorkGallery.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="10fe25d1783d" cmsSource="components/work/WorkGallery.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></SiteElement></header>
   <div className="work-hero__copy"><p><SiteText id="7954f763cb6d" value={"Neuvo Haus / The work index"} source="components/work/WorkGallery.tsx"/></p><h1 id="work-heading">{heading==='A body of work.'?<><SiteText id="28608b44298e" value={"A body"} source="components/work/WorkGallery.tsx"/><br /><SiteText id="7ca36eff50fe" value={"of "} source="components/work/WorkGallery.tsx"/><span><SiteText id="ad24d9b784a3" value={"work."} source="components/work/WorkGallery.tsx"/></span></>:heading}</h1><p className="work-hero__edition"><SiteText id="19cf4e854e55" value={"Identity. Interaction. A little instinct."} source="components/work/WorkGallery.tsx"/></p></div>
   <ContactHeroMark />
   <div className="work-hero__aside"><span><SiteText id="63b4b8bd95a6" value={"A shared point of view"} source="components/work/WorkGallery.tsx"/></span><p><SiteText id="7984234a13a4" value={"Built from curiosity."} source="components/work/WorkGallery.tsx"/><br /><em><SiteText id="386e09e25e89" value={"Made with intent."} source="components/work/WorkGallery.tsx"/></em></p><p className="work-hero__description"><SiteText id="4f421720009d" value={"Brand identities, interfaces and digital places. Different ways to bring a clear idea into the world."} source="components/work/WorkGallery.tsx"/></p><SiteElement component={"a"} cmsId="480ce98d7097" cmsSource="components/work/WorkGallery.tsx" href="#branding"><SiteText id="660b02ffff46" value={"Explore the collection "} source="components/work/WorkGallery.tsx"/><ArrowDownRight size={18} /></SiteElement></div>
   <nav className="work-hero__disciplines" aria-label="Explore work by programme"><p><span><SiteText id="db8a5e769e2e" value={"Five disciplines. Find your direction."} source="components/work/WorkGallery.tsx"/></span><WorkRoute /></p><div>{WORK_PROGRAMMES.map((category,index)=>{const Icon=icons[index];return <SiteElement cmsInstance={category.id} component={"a"} cmsId="bfa021e01aa9" cmsSource="components/work/WorkGallery.tsx" href={`#${category.id}`} key={category.id}><span><SiteText id="f874eb1b2b0f" value={"0"} source="components/work/WorkGallery.tsx"/>{index+1}</span><Icon size={17} aria-hidden="true" /><span><SiteText id="b67224630b75" value={category.short} source="components/work/WorkGallery.tsx"/></span><ArrowDownRight size={15} aria-hidden="true" /></SiteElement>})}</div></nav>
  </section>
  <WorkExhibition />
 </div>
}
