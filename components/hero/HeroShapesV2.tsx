"use client"
import { SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useAppStore } from '@/lib/store'

const slices = [
 { x:0,y:.22,w:.31,h:.686, image:'left' },
 { x:.347,y:.047,w:.31,h:.953,image:'center' },
 { x:.698,y:0,w:.302,h:.804,image:'right' },
]
export function HeroShapesV2() {
 const root = useRef<HTMLDivElement>(null)
 const video = useRef<HTMLVideoElement>(null)
 const canvases = useRef<(HTMLCanvasElement|null)[]>([])
 const reduced = useReducedMotion()
 const isLoading = useAppStore(s=>s.isLoading)
 useEffect(()=>{
  const group=root.current, source=video.current
  if (!group || !source || reduced || isLoading) return
  let visible=false, running=false, disposed=false, generation=0, frame:number|undefined
  const supportsVideoFrames=typeof source.requestVideoFrameCallback === 'function'
  const resize=()=>canvases.current.forEach(canvas=>{
   if(!canvas) return
   const dpr=Math.min(window.devicePixelRatio || 1,2)
   const width=Math.round(canvas.offsetWidth*dpr),height=Math.round(canvas.offsetHeight*dpr)
   if(canvas.width!==width) canvas.width=width
   if(canvas.height!==height) canvas.height=height
  })
  const draw=()=>{
   if(!running || disposed) return
   if(source.readyState>=2 && source.videoWidth){
    canvases.current.forEach((canvas,i)=>{
     const context=canvas?.getContext('2d'), slice=slices[i]
     if(canvas && context) context.drawImage(source,slice.x*source.videoWidth,slice.y*source.videoHeight,slice.w*source.videoWidth,slice.h*source.videoHeight,0,0,canvas.width,canvas.height)
    })
    group.classList.add('v2-shapes--live')
   }
   frame=supportsVideoFrames ? source.requestVideoFrameCallback(draw) : requestAnimationFrame(draw)
  }
  const stop=()=>{
   running=false;generation++;source.pause()
   if(frame!==undefined){ if(supportsVideoFrames) source.cancelVideoFrameCallback(frame); else cancelAnimationFrame(frame) }
   frame=undefined
  }
  const sync=()=>{
   if(!visible || document.hidden){stop();return}
   if(running) return
   running=true
   const playback=++generation
   source.play().then(()=>{if(!disposed && running && playback===generation) draw()}).catch(()=>{if(playback===generation)running=false})
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0})
  observer.observe(group)
  const resizer=new ResizeObserver(resize);resizer.observe(group);resize()
  document.addEventListener('visibilitychange',sync)
  return ()=>{disposed=true;stop();observer.disconnect();resizer.disconnect();document.removeEventListener('visibilitychange',sync)}
 },[isLoading,reduced])
 return <div ref={root} className="v2-shapes" aria-hidden="true">
  {!reduced && <SiteElement component={"video"} cmsId="19becf33ce39" cmsSource="components/hero/HeroShapesV2.tsx" ref={video} className="v2-shapes__source" src="/videos/hero-wave-v2.mp4" muted loop playsInline preload="metadata" />}
  {slices.map((slice,i)=><div className={`v2-shape v2-shape--${slice.image}`} key={slice.image}><div className="v2-shape__tilt"><div className="v2-shape__base"/><canvas ref={el=>{canvases.current[i]=el}} className="v2-shape__video"/></div></div>)}
 </div>
}
