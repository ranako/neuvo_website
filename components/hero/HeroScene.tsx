"use client"
import { SiteText } from '@/components/studio/SiteContent'

import { useEffect, useRef } from 'react'

export function HeroScene({ modelOnly = false }: { modelOnly?: boolean }) {
 const frame=useRef<HTMLIFrameElement>(null)
 const spin=()=>frame.current?.contentWindow?.postMessage({type:'neuvo-scene-spin',force:true},location.origin)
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
  const click=(event:MouseEvent)=>{
   if((event.target as Element).closest('a,button,input,textarea,select,summary'))return
   if(window.getSelection()?.toString())return
   const bounds=element.getBoundingClientRect()
   element.contentWindow?.postMessage({type:'neuvo-scene-spin',x:event.clientX-bounds.left,y:event.clientY-bounds.top},location.origin)
  }
  observer.observe(hero);hero.addEventListener('pointermove',move,{passive:true})
  hero.addEventListener('pointerleave',leave)
  hero.addEventListener('click',click)
  return()=>{observer.disconnect();hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',leave);hero.removeEventListener('click',click)}
 },[])
 return <><iframe ref={frame} className={modelOnly ? 'story-intro__model' : 'hero-imported-scene'} src={`/hero-scene/index.html${modelOnly ? '?model-only=1' : ''}`} title="Neuvo Haus champagne chrome emblem" tabIndex={-1} aria-hidden="true" /><button type="button" className="scene-spin-access" onClick={spin} aria-label="Spin the Neuvo 3D logo" /><span className="scene-spin-caption" aria-hidden="true"><SiteText id="e2fe023a5117" value={"Click to spin"} source="components/hero/HeroScene.tsx"/></span></>
}

