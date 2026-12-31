"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { ScrollTrigger, gsap } from '@/lib/gsap'
import { useAppStore } from '@/lib/store'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './showreel-v2.css'

export function Showreel({embedded=false}:{embedded?:boolean}) {
 const section=useRef<HTMLElement>(null)
 const frame=useRef<HTMLDivElement>(null)
 const video=useRef<HTMLVideoElement>(null)
 const [muted,setMuted]=useState(true)
 const [expanded,setExpanded]=useState(false)
 const [failed,setFailed]=useState(false)
 const reduced=useReducedMotion()
 const isLoading=useAppStore(s=>s.isLoading)
 useLayoutEffect(()=>{
  if(reduced || embedded || !section.current) return
  const context=gsap.context(()=>{
   ScrollTrigger.create({trigger:section.current,start:'top top',end:'bottom bottom',onUpdate:self=>setExpanded(self.progress>.04),onRefresh:self=>setExpanded(self.progress>.04),onLeave:()=>setExpanded(true),onLeaveBack:()=>setExpanded(false)})
  },section)
  return ()=>context.revert()
 },[reduced,embedded])
 useEffect(()=>{
  const source=video.current,card=frame.current
  if(!source || !card || isLoading)return
  let visible=false
  const owner=section.current!
  const sync=()=>{if(document.hidden || !visible || (embedded && owner.dataset.active==='false')){source.pause();return}source.play().catch(()=>{})}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0})
  observer.observe(card);document.addEventListener('visibilitychange',sync)
  owner.addEventListener('neuvo:showreel-active',sync)
  return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);owner.removeEventListener('neuvo:showreel-active',sync);source.pause()}
 },[isLoading,embedded])
 return <section id="showreel" ref={section} className="showreel-v2" data-expanded={expanded || reduced} data-reduced={reduced} aria-label="Neuvo Haus showreel">
  <div className="showreel-v2__stage">
   <div className="showreel-v2__frame" ref={frame}>
    <SiteElement component={"video"} cmsId="70270b9b5b08" cmsSource="components/sections/Showreel.tsx" ref={video} src="/videos/showreel-v2.mp4" playsInline loop muted={muted} preload="metadata" onError={()=>setFailed(true)} aria-label="Neuvo Haus creative studio showreel"/>
    {/* The whole film is a link to the Kooffee Cafe site. A sibling overlay, not a wrapper, so the video keeps its styles and the sound button (z-index 2) stays clickable above it. */}
    <SiteElement component={"a"} cmsId="5c0ffee1a7e2" cmsSource="components/sections/Showreel.tsx" className="showreel-v2__link" href="https://kooffee-cafe.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Visit Kooffee Cafe (opens in a new tab)"/>
    {failed && <p className="showreel-v2__error" role="status"><SiteText id="b422cf7dd31e" value={"The showreel could not load. "} source="components/sections/Showreel.tsx"/><SiteElement component={"a"} cmsId="aa2885abe98d" cmsSource="components/sections/Showreel.tsx" href="/videos/showreel-v2.mp4"><SiteText id="f61e7532cde5" value={"Open video"} source="components/sections/Showreel.tsx"/></SiteElement></p>}
   <button className="showreel-v2__sound" onClick={()=>setMuted(value=>!value)} aria-pressed={!muted}>{muted?<VolumeX size={19} aria-hidden="true"/>:<Volume2 size={19} aria-hidden="true"/>}<span><SiteText id="3376d888adb4" value={"Sound "} source="components/sections/Showreel.tsx"/><SiteText id="2dfc547ab3bb" value={muted?'off':'on'} source="components/sections/Showreel.tsx"/></span></button>
   </div>
  </div>
 </section>
}
export default Showreel
