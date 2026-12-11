'use client'
import { useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowDownRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import type { WorkCase } from '@/lib/work-cases'
import './work-gallery.css'
export function WorkCaseStudy({ project, next, backAnchor = project.slug, backHref, backLabel = "Back to work", nextHref }: {project:WorkCase; next:WorkCase; backAnchor?:string; backHref?:string; backLabel?:string; nextHref?:string}) {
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
    setFrame(Math.min(project.frames.length,Math.floor(self.progress*project.frames.length)+1))
    gsap.set(progress.current,{scaleX:self.progress})
   }}})
   timeline.to(rail,{x:()=>-distance(),duration:1,ease:'none'},0)
   gsap.to('.case-study__grid',{x:()=>-distance()*.16,ease:'none',scrollTrigger:{trigger:element,start:'top top',end:()=>`+=${distance()}`,scrub:.7}})
   const figures=Array.from(element.querySelectorAll<HTMLElement>('.case-study__figure'))
   figures.forEach(figure=>{
    gsap.fromTo(figure,{scale:.93,opacity:.55},{scale:1,opacity:1,ease:'none',scrollTrigger:{trigger:figure,containerAnimation:timeline,start:'left 100%',end:'left 65%',scrub:true}})
    gsap.fromTo(figure.querySelector('img'),{xPercent:-4},{xPercent:4,ease:'none',scrollTrigger:{trigger:figure,containerAnimation:timeline,start:'left 100%',end:'right 0%',scrub:true}})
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
  <header className="case-study__header"><Link href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority /></Link><Link className="case-study__back" href={backHref || `/work#${backAnchor}`}><ArrowLeft size={16} /> {backLabel}</Link></header>
  <div className="case-study__track" ref={track}>
   <div className="case-study__intro"><p className="case-study__label">Neuvo Haus / Selected project</p><h1>{project.title}</h1><div className="case-study__overview"><p>{project.description}</p><div><h2>Services</h2><ul>{project.services.map(service=><li key={service}>{service}</li>)}</ul></div></div><button type="button" onClick={()=>view.current()}>View project <ArrowDownRight size={18} /></button></div>
   {project.frames.map((src,index)=><figure key={`${project.slug}-${index}`} className="case-study__figure"><div className="case-study__image" data-project-landing={index===0?'true':undefined}><Image src={src} alt={`${project.title} — project view ${index+1}`} fill sizes="(max-width: 767px) 90vw, 70vw" priority={index===0} style={{objectPosition:`${project.slug==='medontime'?50:index*25}% 50%`}} /></div><figcaption><span>FIG. {String(index+1).padStart(2,'0')}</span><span>{project.title} / Neuvo Haus</span></figcaption></figure>)}
   <Link href={nextHref || `/work/${next.slug}`} className="case-study__next" data-project-expand="true"><Image src={next.image} alt="" fill sizes="35vw" /><div><span>Next project</span><h2>{next.title}</h2><ArrowRight size={32} /></div></Link>
  </div>
  <div className="case-study__progress" aria-hidden="true"><span>{String(frame).padStart(2,'0')} / {String(project.frames.length).padStart(2,'0')}</span><i><span ref={progress} /></i><span>Scroll to explore →</span></div>
 </section>
}
