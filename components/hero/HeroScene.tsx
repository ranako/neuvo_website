"use client"
import { useEffect, useRef } from 'react'

export function HeroScene() {
 const frame=useRef<HTMLIFrameElement>(null)
 useEffect(()=>{
  const element=frame.current
  const hero=element?.closest('section')
  if(!element || !hero)return
  const move=(event:PointerEvent)=>{
   if(event.pointerType!=='mouse')return
   const bounds=element.getBoundingClientRect()
   element.contentWindow?.postMessage({type:'neuvo-scene-pointer',x:event.clientX-bounds.left,y:event.clientY-bounds.top},location.origin)
  }
  const observer=new IntersectionObserver(([entry])=>element.contentWindow?.postMessage({type:'neuvo-scene-visible',visible:entry.isIntersecting},location.origin))
  const leave=()=>element.contentWindow?.postMessage({type:'neuvo-scene-leave'},location.origin)
  observer.observe(hero);hero.addEventListener('pointermove',move,{passive:true})
  hero.addEventListener('pointerleave',leave)
  return()=>{observer.disconnect();hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',leave)}
 },[])
 return <iframe ref={frame} className="hero-imported-scene" src="/hero-scene/index.html" title="Neuvo Haus chrome emblem on a grainy ivory bird and flower relief" tabIndex={-1} aria-hidden="true" />
}

