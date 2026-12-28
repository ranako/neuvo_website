'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { projectLists } from '@/lib/studio/collections'

import { useLayoutEffect,useRef,useState,type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft,ArrowRight,ArrowUpRight } from '@phosphor-icons/react'
import { gsap,ScrollTrigger } from '@/lib/gsap'
import { WORK_NOTES,WORK_SURFACES } from '@/lib/work-presentation'
import { SiteElement,SiteText } from '@/components/studio/SiteContent'
import { ProjectHoverVideo } from '@/components/work/ProjectHoverVideo'
import './selected-work-showcase.css'

const source='components/sections/SelectedWorkShowcase.tsx'
export function SelectedWorkShowcase(){
 const collections=useSiteCollections()
 const {home:projects,programmes:WORK_PROGRAMMES}=projectLists(collections)
 const root=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null),current=useRef(0)
 const navigate=useRef<(index:number,instant?:boolean)=>void>(()=>{})
 const [active,setActive]=useState(0)
 useLayoutEffect(()=>{
  if(projects.length<2)return
  current.current=0;setActive(0)
  const media=gsap.matchMedia()
  media.add('(min-width:900px) and (min-height:600px) and (prefers-reduced-motion:no-preference)',()=>{
   const section=root.current!,panels=Array.from(section.querySelectorAll<HTMLElement>('.featured-project'))
   section.dataset.enhanced='true'
   let tween:gsap.core.Tween|undefined,moving=false,gestureUntil=0
   let settleTimer:ReturnType<typeof setTimeout>|undefined
   const unlock=()=>{moving=false;window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:false}))}
   const draw=(progress:number)=>{
    const raw=progress*(projects.length-1),nearest=Math.round(raw)
    const position=Math.abs(raw-nearest)<.002?nearest:raw,index=Math.round(position)
    if(index!==current.current){current.current=index;setActive(index)}
    panels.forEach((panel,i)=>{
     const reveal=i===0?1:gsap.utils.clamp(0,1,position-(i-1))
     const distance=gsap.utils.clamp(-1,1,i-position)
     gsap.set(panel,{clipPath:`inset(0% 0% 0% ${(1-reveal)*100}%)`,zIndex:i+1})
     gsap.set(panel.querySelector('.featured-project__art'),{xPercent:distance*2.5})
     gsap.set(panel.querySelector('.featured-project__caption'),{y:distance*22})
     panel.inert=i!==index
     panel.style.pointerEvents=i===index?'auto':'none'
    })
   }
   const bounds=()=>({top:scrollY+section.getBoundingClientRect().top,distance:section.offsetHeight-innerHeight})
   const go=(index:number,instant=false)=>{
    clearTimeout(settleTimer);tween?.kill();const {top,distance}=bounds();moving=true
    const target=gsap.utils.clamp(0,projects.length-1,index)/(projects.length-1)
    window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:true}))
    tween=gsap.to(window,{scrollTo:{y:top+distance*target,autoKill:false},duration:instant?0:.64,ease:'power3.inOut',onUpdate:()=>draw(distance>0?(scrollY-top)/distance:target),onComplete:()=>{draw(target);unlock()},onInterrupt:unlock})
   }
   navigate.current=go
   draw(0)
   ScrollTrigger.create({trigger:section,start:'top top',end:'bottom bottom',onUpdate:self=>draw(self.progress),onRefresh:self=>draw(self.progress)})
   const wheel=(event:WheelEvent)=>{
    if(event.ctrlKey||Math.abs(event.deltaY)<Math.abs(event.deltaX))return
    const {top,distance}=bounds(),direction=Math.sign(event.deltaY),now=performance.now()
    if(!direction||scrollY<top-2||scrollY>top+distance+2)return
    const continuing=now<gestureUntil
    if(!moving&&!continuing&&((direction<0&&current.current===0)||(direction>0&&current.current===projects.length-1)))return
    event.preventDefault();event.stopImmediatePropagation();gestureUntil=now+200
    if(!moving&&!continuing)go(current.current+direction)
   }
   // Native scrollbar, keyboard and incoming Lenis momentum can stop between projects.
   // Let the gesture finish, then complete the same transition to its nearest project.
   const settle=()=>{
    clearTimeout(settleTimer)
    if(moving)return
    settleTimer=setTimeout(()=>{
     const {top,distance}=bounds()
     if(moving||distance<=0||scrollY<top||scrollY>top+distance)return
     const position=(scrollY-top)/distance*(projects.length-1)
     if(Math.abs(position-Math.round(position))>.002)go(Math.round(position))
    },180)
   }
   window.addEventListener('scroll',settle,{passive:true})
   window.addEventListener('wheel',wheel,{passive:false,capture:true})
   return()=>{clearTimeout(settleTimer);delete section.dataset.enhanced;window.removeEventListener('scroll',settle);window.removeEventListener('wheel',wheel,true);tween?.kill();navigate.current=()=>{};panels.forEach(panel=>{panel.inert=false;panel.style.removeProperty('pointer-events')});if(moving)window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:false}))}
  },root)
  let alive=true
  document.fonts.ready.then(()=>{if(alive)ScrollTrigger.refresh()})
  return()=>{alive=false;media.revert()}
 },[collections,projects.length])
 if(!projects.length)return null
 return <section ref={root} id="works" className="selected-work works-exhibit font-grotesk" aria-labelledby="works-heading" style={{'--selected-work-scroll':`${100+62*(projects.length-1)}svh`,'--selected-work-columns':Math.min(projects.length,5)} as CSSProperties}>
  <div className="selected-work__stage">
   <header className="selected-work__header"><h2 id="works-heading"><SiteText id="b2e0ea488421" value="Ideas made" source="components/sections/Works.tsx"/>{' '}<span><SiteText id="5a95298a8064" value="tangible." source="components/sections/Works.tsx"/></span></h2><SiteElement component={Link} cmsId="4a2317889054" cmsSource="components/sections/Works.tsx" className="selected-work__all" href="/work"><SiteText id="00e4b5b6f2db" value="All selected work " source="components/sections/Works.tsx"/><ArrowUpRight size={19}/></SiteElement></header>
   <div className="selected-work__window" ref={rail}>
    {projects.map((project,index)=>{
     const category=WORK_PROGRAMMES.find(item=>(item.projects as readonly string[]).includes(project.slug))!
     return <SiteElement component={Link} cmsInstance={project.slug} cmsId="home-featured-project" cmsSource={source} href={`/work/${project.slug}?from=home`} key={project.slug} className="featured-project" style={{backgroundColor:WORK_SURFACES[project.slug]}} data-project-expand="true" data-cursor-label="View project">
      <div className="featured-project__art"><SiteElement component={Image} cmsInstance={project.slug} cmsId="bc469839640d" cmsSource="components/work/WorkExhibition.tsx" src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width:899px) 92vw, 92vw" loading={index===0?'eager':'lazy'}/>{project.coverVideo && <ProjectHoverVideo src={project.coverVideo} />}</div>
      <div className="featured-project__shade" aria-hidden="true"/>
      <div className="featured-project__caption"><div><p className="featured-project__category"><SiteText id="home-project-category" value={category?.title||"Selected work"} source={source}/></p><h3>{project.title}</h3><p className="featured-project__note"><SiteText id="home-project-note" value={project.cardNote||WORK_NOTES[project.slug]||project.description} source={source}/></p></div><span className="featured-project__open"><SiteText id="home-project-open" value="View project" source={source}/><ArrowUpRight size={22}/></span></div>
     </SiteElement>
    })}
   </div>
   <div className="selected-work__controls"><nav className="selected-work__index" aria-label="Selected project index">{projects.map((project,index)=><button key={project.slug} type="button" aria-label={`Show ${String(index+1).padStart(2,'0')} ${project.title}`} aria-current={active===index?'true':undefined} onClick={event=>navigate.current(index,event.detail===0)}><span className="selected-work__thumbnail"><SiteElement component={Image} cmsInstance={project.slug} cmsId="bc469839640d" cmsSource="components/work/WorkExhibition.tsx" src={project.image} alt={`${project.title} project artwork`} fill sizes="60px"/></span><span><small>{String(index+1).padStart(2,'0')}</small>{project.title}</span></button>)}</nav><div className="selected-work__arrows"><span aria-live="polite" aria-atomic="true">{String(active+1).padStart(2,'0')}<small> / {String(projects.length).padStart(2,'0')}</small></span><button type="button" aria-label="Previous selected project" disabled={active===0} onClick={event=>navigate.current(active-1,event.detail===0)}><ArrowLeft size={19}/></button><button type="button" aria-label="Next selected project" disabled={active===projects.length-1} onClick={event=>navigate.current(active+1,event.detail===0)}><ArrowRight size={19}/></button></div></div>
  </div>
 </section>
}
