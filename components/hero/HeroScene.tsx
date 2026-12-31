"use client"
import { useEffect, useRef } from 'react'

export function HeroScene({ modelOnly = false, spinLabel }: { modelOnly?: boolean; spinLabel?: string }) {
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
  // The first visibility report can arrive before the scene is listening (landing on /#works, for
  // example), which left it drawing off screen. Remember the last report and repeat it once the scene is ready.
  let visible:boolean|null=null
  const sendVisible=()=>{if(visible!==null)element.contentWindow?.postMessage({type:'neuvo-scene-visible',visible},location.origin)}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sendVisible()})
  const ready=(event:MessageEvent)=>{if(event.origin===location.origin&&event.source===element.contentWindow&&event.data?.type==='neuvo-scene-ready')sendVisible()}
  window.addEventListener('message',ready)
  const copy=hero.querySelector<HTMLElement>('.hero-v2__editorial-copy')
  const note=hero.querySelector<HTMLElement>('.hero-v2__studio-note')
  const sendGap=()=>{
   if(!copy||!note)return
   // Layout coordinates ignore the showreel's animated text transforms.
   element.contentWindow?.postMessage({type:'neuvo-scene-gap',width:element.clientWidth,height:element.clientHeight,
    top:copy.offsetTop+copy.offsetHeight,bottom:note.offsetTop},location.origin)
  }
  const layout=new ResizeObserver(sendGap)
  if(copy&&note){
   layout.observe(copy);layout.observe(note);layout.observe(element)
   element.addEventListener('load',sendGap)
  }
  const leave=()=>element.contentWindow?.postMessage({type:'neuvo-scene-leave'},location.origin)
  const click=(event:MouseEvent)=>{
   if((event.target as Element).closest('a,button,input,textarea,select,summary'))return
   if(window.getSelection()?.toString())return
   const bounds=element.getBoundingClientRect()
   element.contentWindow?.postMessage({type:'neuvo-scene-spin',x:event.clientX-bounds.left,y:event.clientY-bounds.top},location.origin)
  }
  observer.observe(modelOnly ? element : hero);hero.addEventListener('pointermove',move,{passive:true})
  hero.addEventListener('pointerleave',leave)
  hero.addEventListener('click',click)
  return()=>{layout.disconnect();element.removeEventListener('load',sendGap);observer.disconnect();window.removeEventListener('message',ready);hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',leave);hero.removeEventListener('click',click)}
 },[modelOnly])
 const sceneUrl = modelOnly ? '/hero-scene/index.html?model-only=1&story-emblem=1' : '/hero-scene/index.html'
 return <>
  <iframe ref={frame} className={modelOnly ? 'story-intro__model' : 'hero-imported-scene'} src={sceneUrl} title="Neuvo Haus champagne chrome emblem" tabIndex={-1} aria-hidden="true" />
  <button type="button" className={spinLabel ? 'story-intro__spin' : 'scene-spin-access'} onClick={spin} aria-label="Spin the Neuvo 3D logo">
   {spinLabel && <span aria-hidden="true">{spinLabel}</span>}
  </button>
 </>
}

