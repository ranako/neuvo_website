"use client"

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
    <video ref={video} src="/videos/showreel-v2.mp4" playsInline loop muted={muted} preload="metadata" onError={()=>setFailed(true)} aria-label="Neuvo Haus creative studio showreel"/>
    {failed && <p className="showreel-v2__error" role="status">The showreel could not load. <a href="/videos/showreel-v2.mp4">Open video</a></p>}
   </div>
   <button className="showreel-v2__sound" onClick={()=>setMuted(value=>!value)} aria-label={muted?'Turn showreel sound on':'Mute showreel'} aria-pressed={!muted}>{muted?<VolumeX size={19}/>:<Volume2 size={19}/>}<span>Sound {muted?'off':'on'}</span></button>
  </div>
 </section>
}
export default Showreel
