'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useReducedMotion } from 'motion/react'
import { ArrowUpRight, Compass, LockKey, PenNib, Stack } from '@phosphor-icons/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { services } from './data'
import './process-studio.css'

const steps=[
 {title:services[0].title,icon:Compass,kicker:'First, the right questions.',description:'We start by listening. Your ambitions, audience and constraints give the work a clear direction before anything takes shape.',detail:'Research and references become a shared point of view, so every creative decision has something solid behind it.',outputs:['Discovery','Audience & market research','Creative direction']},
 {title:services[1].title,icon:PenNib,kicker:'Then, an idea with character.',description:'We sketch, test and refine the idea into a visual language. Identity, interface and expression grow from the same thinking.',detail:'You see the work as it develops, with room to ask questions, explore possibilities and shape the details together.',outputs:['Concept exploration','Design development','Collaborative reviews']},
 {title:services[2].title,icon:Stack,kicker:'Finally, ready for the real world.',description:'We walk you through the decisions, refine the final details, and prepare the work for the people who will use it.',detail:'You leave with organised files, practical systems and clear guidance, ready to launch and keep moving.',outputs:['Final refinements','Production-ready assets','Guidelines & handover']},
]

export function Process() {
 const root=useRef<HTMLElement>(null)
 const [active,setActive]=useState(0)
 const reduced=useReducedMotion()
 useLayoutEffect(()=>{
  const element=root.current
  if(!element)return
  const track=element.querySelector<HTMLElement>('.method-track')!
  const markers=Array.from(element.querySelectorAll<HTMLElement>('.method-step__marker'))
  const measure=()=>track.style.setProperty('--method-rail-length',String(markers.at(-1)!.getBoundingClientRect().top-markers[0].getBoundingClientRect().top)+'px')
  measure()
  if(reduced)return()=>track.style.removeProperty('--method-rail-length')
  const context=gsap.context(()=>{
   gsap.fromTo('.method-title-line>span',{yPercent:110},{yPercent:0,duration:.85,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:root.current,start:'top 85%',once:true}})
   gsap.timeline({scrollTrigger:{trigger:markers[0],start:'center 60%',endTrigger:markers.at(-1),end:'center 60%',scrub:true,invalidateOnRefresh:true,onRefreshInit:measure}})
    .fromTo('.method-line__fill',{scaleY:0},{scaleY:1,ease:'none',duration:1},0)
    .fromTo('.method-progress__fill',{scaleX:0},{scaleX:1,ease:'none',duration:1},0)
   gsap.utils.toArray<HTMLElement>('.method-step').forEach((step,index)=>{
    ScrollTrigger.create({trigger:step,start:'top+=17.5 60%',end:'bottom 60%',onEnter:()=>setActive(index),onEnterBack:()=>setActive(index)})
    gsap.fromTo(step.querySelector('.method-step__content'),{y:20,autoAlpha:0},{y:0,autoAlpha:1,duration:.65,ease:'power3.out',scrollTrigger:{trigger:step,start:'top 90%',once:true}})
   })
   gsap.fromTo('.method-privacy',{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.7,ease:'power3.out',scrollTrigger:{trigger:'.method-privacy',start:'top 92%',once:true}})
  },root)
  let alive=true
  document.fonts.ready.then(()=>{if(alive)ScrollTrigger.refresh()})
  return()=>{alive=false;context.revert();track.style.removeProperty('--method-rail-length')}
 },[reduced])
 return <section className="process section-shell process-studio" id="approach" aria-labelledby="method-title" ref={root}>
  <div className="method-layout">
   <div className="method-intro">
    <p className="method-eyebrow">What we do / Our approach</p>
    <h2 id="method-title"><span className="method-title-line"><span>Different.</span></span><span className="method-title-line"><span>By design.</span></span></h2>
    <p className="method-intro__lead">A clear process, a direct conversation, and care that carries from the first question to the final handover.</p>
    <div className="method-progress" aria-hidden="true"><div><span className="method-progress__number">0{active+1}</span><span>/ 03</span><span>From idea to delivery</span></div><div className="method-progress__track"><span className="method-progress__fill"/></div><p>{steps[active].kicker}</p></div>
   </div>
   <div className="method-track">
    <span className="method-line" aria-hidden="true"><span className="method-line__fill"/></span>
   <ol className="method-steps" aria-label="Our process">
    {steps.map((step,index)=>{const Icon=step.icon;return <li key={step.title} className="method-step" data-current={active===index}>
     <span className="method-step__marker" aria-hidden="true">0{index+1}</span>
     <div className="method-step__content"><div className="method-step__top"><p>{step.kicker}</p><Icon size={25} weight="light" aria-hidden="true"/></div><h3>{step.title}</h3><p className="method-step__description">{step.description}</p><p className="method-step__detail">{step.detail}</p><div className="method-step__outputs"><span>What takes shape</span><ul>{step.outputs.map(output=><li key={output}>{output}</li>)}</ul></div></div>
    </li>})}
   </ol>
   </div>
  </div>
  <aside className="method-privacy" aria-label="Privacy throughout the process"><LockKey size={32} weight="light" aria-hidden="true"/><div><p className="method-eyebrow">Privacy, throughout.</p><h3>Your ideas stay yours.</h3><p>Private review links, careful file access, and NDAs on request. Your unreleased work stays behind the scenes until you’re ready.</p></div><Link href="/contact">Let’s talk <ArrowUpRight size={20} aria-hidden="true"/></Link></aside>
 </section>
}
