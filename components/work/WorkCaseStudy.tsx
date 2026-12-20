'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'

import { useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowDownRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import type { WorkCase } from '@/lib/work-cases'
import './work-gallery.css'
export function WorkCaseStudy({ project, next, backAnchor = project.slug, backHref, backLabel = "Back to work", nextHref }: {project:WorkCase; next:WorkCase; backAnchor?:string; backHref?:string; backLabel?:string; nextHref?:string}) {
 const mediaItems=[...project.frames.map(src=>({src,video:false})),...(project.galleryVideos??[]).map(src=>({src,video:true}))]
 const router=useRouter()
 const root=useRef<HTMLElement>(null),track=useRef<HTMLDivElement>(null)
 const progress=useRef<HTMLSpanElement>(null)
 const view=useRef<()=>void>(()=>{})
 const [frame,setFrame]=useState(1)
 useLayoutEffect(()=>{
  window.dispatchEvent(new Event('neuvo:scroll-to-top'))
  window.scrollTo({top:0,left:0,behavior:'instant'})
  const media=gsap.matchMedia()
  media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)',()=>{
   const element=root.current!,rail=track.current!
   const distance=()=>Math.max(0,rail.scrollWidth-innerWidth)
   const timeline=gsap.timeline({scrollTrigger:{trigger:element,pin:true,start:'top top',end:()=>`+=${distance()}`,scrub:.7,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{
    setFrame(Math.min(mediaItems.length,Math.floor(self.progress*mediaItems.length)+1))
    gsap.set(progress.current,{scaleX:self.progress})
   }}})
   timeline.to(rail,{x:()=>-distance(),duration:1,ease:'none'},0)
   gsap.to('.case-study__grid',{x:()=>-distance()*.16,ease:'none',scrollTrigger:{trigger:element,start:'top top',end:()=>`+=${distance()}`,scrub:.7}})
   const figures=Array.from(element.querySelectorAll<HTMLElement>('.case-study__figure'))
   figures.forEach(figure=>{
    gsap.fromTo(figure,{scale:.93,opacity:.55},{scale:1,opacity:1,ease:'none',scrollTrigger:{trigger:figure,containerAnimation:timeline,start:'left 100%',end:'left 65%',scrub:true}})
    const media=figure.querySelector('img:not([src*="work-portfolio"]),video')
    if(media)gsap.fromTo(media,{xPercent:-4},{xPercent:4,ease:'none',scrollTrigger:{trigger:figure,containerAnimation:timeline,start:'left 100%',end:'right 0%',scrub:true}})
   })
   view.current=()=>{const pin=timeline.scrollTrigger;if(pin)gsap.to(window,{scrollTo:{y:pin.start+Math.min(innerWidth*.8,distance()),autoKill:true},duration:.9,ease:'power3.inOut'})}
   return()=>{view.current=()=>{}}
  },root)
  media.add('(max-width: 767px), (prefers-reduced-motion: reduce)',()=>{
   view.current=()=>root.current?.querySelector('.case-study__figure')?.scrollIntoView({behavior:'auto',block:'start'})
  })
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.fromTo('.case-study__intro > *',{y:24,opacity:0},{y:0,opacity:1,duration:.8,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'})
  },root)
  let alive=true
  document.fonts.ready.then(()=>{if(alive)ScrollTrigger.refresh()})
  return()=>{alive=false;media.revert()}
 },[project])
 useLayoutEffect(()=>{
  const back=(event:KeyboardEvent)=>{if(event.key==='Escape')router.push(backHref || `/work#${backAnchor}`)}
  window.addEventListener('keydown',back)
  return()=>window.removeEventListener('keydown',back)
 },[backAnchor,backHref,router])
 return <section ref={root} className="case-study" aria-label={`${project.title} case study`}>
  <div className="case-study__grid" aria-hidden="true" />
  <header className="case-study__header"><SiteElement component={Link} cmsId="acf5a186abb9" cmsSource="components/work/WorkCaseStudy.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="308a5f17fd13" cmsSource="components/work/WorkCaseStudy.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></SiteElement><SiteElement component={Link} cmsId="28750f2a6b32" cmsSource="components/work/WorkCaseStudy.tsx" className="case-study__back" href={backHref || `/work#${backAnchor}`}><ArrowLeft size={16} /> <SiteText id="0e618821aab5" value={backLabel} source="components/work/WorkCaseStudy.tsx"/></SiteElement></header>
  <div className="case-study__track" ref={track}>
   <div className="case-study__intro"><p className="case-study__label"><SiteText id="767b0a27fcbb" value={"Neuvo Haus / Selected project"} source="components/work/WorkCaseStudy.tsx"/></p><h1><SiteText id="c2d96aa321c4" value={project.title} source="components/work/WorkCaseStudy.tsx"/></h1><div className="case-study__overview"><p><SiteText id="01345bc68514" value={project.description} source="components/work/WorkCaseStudy.tsx"/></p><div><h2><SiteText id="d06b22c95960" value={"Services"} source="components/work/WorkCaseStudy.tsx"/></h2><ul>{project.services.map(service=><li key={service}><SiteText id="d32d443018ce" value={service} source="components/work/WorkCaseStudy.tsx"/></li>)}</ul></div></div><button type="button" onClick={()=>view.current()}><SiteText id="494a0aa79a79" value={"View project "} source="components/work/WorkCaseStudy.tsx"/><ArrowDownRight size={18} /></button></div>
   {mediaItems.map(({src,video},index)=><figure key={`${project.slug}-${index}`} className="case-study__figure"><div className="case-study__image" data-project-landing={index===0?'true':undefined}><>{video?<video src={src} controls playsInline preload="metadata" aria-label={project.title+' project video'} style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<SiteElement cmsInstance={`${project.slug}-${index}`} component={Image} cmsId="0229e7c57cf2" cmsSource="components/work/WorkCaseStudy.tsx" src={src} alt={`${project.title} — project view ${index+1}`} fill sizes="(max-width: 767px) 90vw, 70vw" priority={index===0} style={{objectPosition:`${project.slug==='medontime'?50:index*25}% 50%`}} />}</></div><figcaption><span><SiteText id="f4199bd018e6" value={"FIG. "} source="components/work/WorkCaseStudy.tsx"/><SiteText id="3570034d60bc" value={String(index+1).padStart(2,'0')} source="components/work/WorkCaseStudy.tsx"/></span><span><SiteText id="19c68eeaae57" value={project.title} source="components/work/WorkCaseStudy.tsx"/> <SiteText id="9794b247c8a3" value={" / Neuvo Haus"} source="components/work/WorkCaseStudy.tsx"/></span></figcaption></figure>)}
   <SiteElement component={Link} cmsId="cd787aab12e5" cmsSource="components/work/WorkCaseStudy.tsx" href={nextHref || `/work/${next.slug}`} className="case-study__next" data-project-expand="true"><SiteElement component={Image} cmsId="25125db06af5" cmsSource="components/work/WorkCaseStudy.tsx" src={next.image} alt="" fill sizes="35vw" /><div><span><SiteText id="95d69647d58c" value={"Next project"} source="components/work/WorkCaseStudy.tsx"/></span><h2><SiteText id="7b07f989884d" value={next.title} source="components/work/WorkCaseStudy.tsx"/></h2><ArrowRight size={32} /></div></SiteElement>
  </div>
  <div className="case-study__progress" aria-hidden="true"><span><SiteText id="7bf2e9af865a" value={String(frame).padStart(2,'0')} source="components/work/WorkCaseStudy.tsx"/> <SiteText id="a8cc1f4fb3b4" value={" / "} source="components/work/WorkCaseStudy.tsx"/><SiteText id="d3a6e8935349" value={String(mediaItems.length).padStart(2,'0')} source="components/work/WorkCaseStudy.tsx"/></span><i><span ref={progress} /></i><span><SiteText id="afbe34114cb0" value={"Scroll to explore →"} source="components/work/WorkCaseStudy.tsx"/></span></div>
 </section>
}
