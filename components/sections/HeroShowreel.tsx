'use client'

import { useLayoutEffect, useRef } from 'react'
import { Hero } from './Hero'
import { Showreel } from './Showreel'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useAppStore } from '@/lib/store'
import './hero-showreel.css'

/** A single viewport hands the opening scene over to the film. */
export function HeroShowreel() {
 const root=useRef<HTMLDivElement>(null)
 const reduced=useReducedMotion()
 const loading=useAppStore(s=>s.isLoading)
 useLayoutEffect(()=>{
  const element=root.current
  if(!element || loading || reduced)return
  const hero=element.querySelector<HTMLElement>('#hero')!
  const reel=element.querySelector<HTMLElement>('#showreel')!
  const scene=element.querySelector<HTMLIFrameElement>('.hero-imported-scene')!
  let exit=0,active=false
  const syncScene=()=>scene.contentWindow?.postMessage({type:'neuvo-scene-transition',progress:exit},location.origin)
  const ready=(event:MessageEvent)=>{
   if(event.origin===location.origin && event.source===scene.contentWindow && event.data?.type==='neuvo-scene-ready')syncScene()
  }
  window.addEventListener('message',ready)
  scene.addEventListener('load',syncScene)
  element.dataset.motion='true'
  reel.dataset.active='false'
  const state={progress:0}
  const context=gsap.context(()=>{
   const timeline=gsap.timeline({scrollTrigger:{
    trigger:element,start:'top top',end:'bottom bottom',scrub:.3,invalidateOnRefresh:true,
   }})
   // Every track ends with the film arrival: no empty tail in the sticky scroll.
   timeline.to(state,{progress:1,duration:.77,ease:'none',onUpdate:()=>{
    exit=gsap.utils.clamp(0,1,(state.progress-.04)/.7)
    syncScene()
    const next=state.progress>.3
    if(next!==active){
     active=next;reel.dataset.active=String(next)
     reel.dispatchEvent(new CustomEvent('neuvo:showreel-active'))
    }
    hero.inert=state.progress>.55
    reel.inert=state.progress<.3
   }},0)
   timeline.to('.hero-v2__editorial-copy',{xPercent:-120,y:-40,autoAlpha:0,duration:.42,ease:'power2.inOut'},.02)
   timeline.to('.hero-v2__studio-note',{xPercent:120,y:-30,autoAlpha:0,duration:.42,ease:'power2.inOut'},.04)
   timeline.to('.hero-v2__disciplines',{xPercent:120,y:80,autoAlpha:0,duration:.38,ease:'power2.inOut'},.06)
   timeline.to('.hero-v2__top',{yPercent:-140,autoAlpha:0,duration:.3,ease:'power2.inOut'},.08)
   timeline.fromTo(reel,{autoAlpha:0},{autoAlpha:1,duration:.2,ease:'none'},.18)
   timeline.fromTo('.showreel-v2__frame',{
    y:()=>window.innerHeight*.65,scale:.86,rotationX:6,transformPerspective:1400,
   },{y:0,scale:1,rotationX:0,duration:.59,ease:'power2.inOut'},.18)
   timeline.fromTo('.showreel-v2__sound',{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.15,ease:'power2.out'},.62)
   // Hold the finished scene behind the following section, without adding scroll distance.
   ScrollTrigger.create({
    trigger:element,start:'bottom bottom',end:'bottom top',
    onToggle:self=>{element.dataset.covered=String(self.isActive)},
    onUpdate:self=>element.style.setProperty('--work-cover-dim',String(self.progress*.1)),
    onRefresh:self=>{element.dataset.covered=String(self.isActive);element.style.setProperty('--work-cover-dim',String(self.progress*.1))},
   })
  },element)
  return()=>{
   context.revert();hero.inert=false;reel.inert=false
   delete element.dataset.motion;delete element.dataset.covered;delete reel.dataset.active
   element.style.removeProperty('--work-cover-dim')
   reel.dispatchEvent(new CustomEvent('neuvo:showreel-active'))
   exit=0;syncScene()
   window.removeEventListener('message',ready);scene.removeEventListener('load',syncScene)
  }
 },[loading,reduced])
 return <div className="hero-showreel" ref={root}>
  <div className="hero-showreel__stage"><Hero/><Showreel embedded/></div>
 </div>
}
