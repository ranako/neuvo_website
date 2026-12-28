'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { projectLists } from '@/lib/studio/collections'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'

import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, ArrowRight, ArrowLeft } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { WORK_SURFACES } from '@/lib/work-presentation'
import { ProjectHoverVideo } from './ProjectHoverVideo'
import './work-exhibition.css'

function ExhibitProjectCard({project,href,onFocus}:{project:ReturnType<typeof projectLists>['projects'][number];href:string;onFocus?:React.FocusEventHandler<HTMLAnchorElement>}){
 const {slug}=project
 return <SiteElement cmsInstance={slug} component={Link} cmsId="4e3280c8db14" cmsSource="components/work/WorkExhibition.tsx" href={href} data-project-expand="true" onFocus={onFocus}>
  <div className="work-gallery__art exhibit-art" style={{backgroundColor:WORK_SURFACES[slug]}}>
   <div className="exhibit-art__drift">
    <SiteElement cmsInstance={slug} component={Image} cmsId="bc469839640d" cmsSource="components/work/WorkExhibition.tsx" src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width:767px) 90vw, 89vw" />
    {project.coverVideo && <ProjectHoverVideo src={project.coverVideo} />}
   </div>
  </div>
  <div className="exhibit-caption"><h3>{project.title}</h3><span><SiteText id="c4aa491fb7d9" value={"View project "} source="components/work/WorkExhibition.tsx"/><ArrowUpRight size={20}/></span></div>
 </SiteElement>
}

export function WorkExhibition(){
 const collections=useSiteCollections()
 const {projects:WORK_CASES,programmes:WORK_PROGRAMMES}=projectLists(collections)
 const chapterProjects=new Set(WORK_PROGRAMMES.flatMap(category=>category.projects.slice(0,2)))
 const additionalProjects=WORK_CASES.filter(project=>project.portfolio&&!chapterProjects.has(project.slug))
 const root=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const host=root.current!
  const scenes=Array.from(host.querySelectorAll<HTMLElement>('.exhibit-scene'))
  const media=gsap.matchMedia()
  const desktop='(min-width:1024px) and (min-height:720px) and (prefers-reduced-motion:no-preference)'
  const measure=()=>scenes.forEach(scene=>{
   const stage=scene.querySelector<HTMLElement>('.exhibit-stage')!
   const cards=Array.from(scene.querySelectorAll<HTMLElement>('.exhibit-plate'))
   const horizontal=matchMedia(desktop).matches
   scene.querySelectorAll<HTMLElement>('.exhibit-anchor').forEach(anchor=>{
    const index=Math.max(0,cards.findIndex(card=>card.dataset.project===anchor.dataset.project))
    anchor.style.top=`${horizontal ? index*(scene.offsetHeight-stage.offsetHeight)/Math.max(1,cards.length-1) : (cards[index]??scene).getBoundingClientRect().top-scene.getBoundingClientRect().top}px`
   })
  })
  media.add(desktop,()=>{
   scenes.forEach(scene=>{
    const rail=scene.querySelector<HTMLElement>('.exhibit-plates')!
    const viewport=scene.querySelector<HTMLElement>('.exhibit-window')!
    const cards=Array.from(scene.querySelectorAll<HTMLElement>('.exhibit-plate'))
    const distance=()=>Math.max(0,rail.scrollWidth-viewport.clientWidth)
    gsap.to(rail,{x:()=>-distance(),ease:'none',scrollTrigger:{trigger:scene,start:'top 128px',end:()=>`+=${scene.offsetHeight-scene.querySelector<HTMLElement>('.exhibit-stage')!.offsetHeight}`,scrub:.35,invalidateOnRefresh:true,onUpdate:trigger=>{
     const index=Math.round(trigger.progress*(cards.length-1))
     scene.querySelectorAll<HTMLButtonElement>('.exhibit-project-tab').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    }}})
    cards.forEach(card=>gsap.fromTo(card.querySelector('.exhibit-art__drift'),{xPercent:-1.5},{xPercent:1.5,ease:'none',scrollTrigger:{trigger:scene,start:'top bottom',end:'bottom top',scrub:.5}}))
   })
  },root)
  media.add('(prefers-reduced-motion:no-preference)',()=>{
   scenes.forEach(scene=>gsap.fromTo(scene.querySelector('.exhibit-title>span'),{yPercent:105},{yPercent:0,duration:.65,ease:'power3.out',clearProps:'transform',scrollTrigger:{trigger:scene,start:'top 90%',once:true}}))
  },root)
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{
   if(entry.isIntersecting)host.querySelectorAll('.exhibit-nav a').forEach(link=>{if(link.getAttribute('href')===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})
  })},{rootMargin:'-25% 0px -50% 0px'})
  scenes.forEach(scene=>observer.observe(scene))
  const revealHash=()=>{
   let id='';try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
   const target=id?document.getElementById(id):null
   if(target&&host.contains(target)){
    const y=target.getBoundingClientRect().top+window.scrollY-128
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:Math.max(0,y)}))
    window.scrollTo({top:Math.max(0,y),behavior:'instant'})
   }
  }
  let alive=true,frame=0
  const refresh=()=>{measure()}
  ScrollTrigger.addEventListener('refresh',refresh)
  const resize=new ResizeObserver(measure)
  scenes.forEach(scene=>resize.observe(scene))
  document.fonts.ready.then(()=>{if(alive){measure();ScrollTrigger.refresh();frame=requestAnimationFrame(revealHash)}})
  return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();ScrollTrigger.removeEventListener('refresh',refresh);media.revert()}
 },[collections])
 const selectProject=(event:React.SyntheticEvent<HTMLElement>,index:number)=>{
  if(!matchMedia('(min-width:1024px) and (min-height:720px) and (prefers-reduced-motion:no-preference)').matches)return
  const scene=event.currentTarget.closest<HTMLElement>('.exhibit-scene')!
  const stage=scene.querySelector<HTMLElement>('.exhibit-stage')!
  const y=scene.getBoundingClientRect().top+window.scrollY-128+index*(scene.offsetHeight-stage.offsetHeight)
  window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y}))
  window.scrollTo({top:y,behavior:'instant'})
  const viewport=scene.querySelector<HTMLElement>('.exhibit-window')!
  viewport.scrollLeft=0
  ScrollTrigger.update()
  ScrollTrigger.getAll().filter(trigger=>trigger.trigger===scene).forEach(trigger=>{const tween=trigger.getTween();if(tween&&typeof tween.progress==='function')tween.progress(1)})
 }
 return <div ref={root} className="work-exhibition">
  <nav className="exhibit-nav" aria-label="Work disciplines"><span><SiteText id="fa21be8b6f02" value={"Selected perspectives"} source="components/work/WorkExhibition.tsx"/></span><div>{WORK_PROGRAMMES.map(category=><SiteElement cmsInstance={category.id} component={"a"} cmsId="09507b794014" cmsSource="components/work/WorkExhibition.tsx" href={`#${category.id}`} key={category.id}><SiteText id="bc5472785682" value={category.short} source="components/work/WorkExhibition.tsx"/></SiteElement>)}</div></nav>
  {WORK_PROGRAMMES.map((category)=><section className={`exhibit-scene exhibit-scene--${category.id}`} id={category.id} key={category.id} aria-labelledby={`exhibit-${category.id}`}>
   {category.projects.flatMap(slug=>[
    <span className="exhibit-anchor" id={`${category.id}-${slug}`} data-project={slug} key={`${category.id}-${slug}`} aria-hidden="true"/>,
    (WORK_PROGRAMMES.find(item=>item.projects.slice(0,2).includes(slug))??WORK_PROGRAMMES.find(item=>item.projects.includes(slug)))?.id===category.id?<span className="exhibit-anchor" id={slug} data-project={slug} key={slug} aria-hidden="true"/>:null,
   ])}
   <div className="exhibit-stage">
    <header className="exhibit-head"><div><h2 className="exhibit-title" id={`exhibit-${category.id}`}><span><SiteText id="1faf5c97b472" value={category.short==='Web'?'Web design.':category.short==='Apps'?'App design.':category.title+'.'} source="components/work/WorkExhibition.tsx"/></span></h2><p className="exhibit-note"><SiteText id="71f3fe0b2dcc" value={category.note} source="components/work/WorkExhibition.tsx"/></p></div><SiteElement cmsInstance={category.id} component={Link} cmsId="9851745d09b0" cmsSource="components/work/WorkExhibition.tsx" className="exhibit-more" href={`/work/category/${category.id}`}><span><SiteText id="1f776ffa8ac0" value={"Explore more projects"} source="components/work/WorkExhibition.tsx"/></span><ArrowUpRight size={20}/></SiteElement></header>
    <div className="exhibit-window"><div className="exhibit-plates">{category.projects.slice(0,2).map((slug,index)=>{const project=WORK_CASES.find(item=>item.slug===slug)!;return <article key={slug} className="exhibit-plate exhibit-primary" data-project={slug}>
     <ExhibitProjectCard project={project} href={"/work/"+slug+"?from="+category.id} onFocus={event=>selectProject(event,index)} />
    </article>})}</div></div>
    <div className="exhibit-summary"><p><SiteText id="9239c6de5409" value={category.description} source="components/work/WorkExhibition.tsx"/></p><div className="exhibit-project-controls" aria-label={`${category.title} featured projects`}>{category.projects.slice(0,2).map((slug,index)=><button type="button" key={slug} className="exhibit-project-tab" aria-pressed={index===0} onClick={event=>selectProject(event,index)}><span>{index===0?<ArrowLeft size={16}/>:<ArrowRight size={16}/>}</span>{WORK_CASES.find(project=>project.slug===slug)!.title}</button>)}</div><span>{category.projects.length} <SiteText id="681cea62171e" value={" projects in this collection"} source="components/work/WorkExhibition.tsx"/></span></div>
   </div>
  </section>)}
  {additionalProjects.length>0 && <section className="exhibit-archive" aria-labelledby="work-case-studies">
   <h2 id="work-case-studies" className="exhibit-title">More case studies</h2>
   <div className="exhibit-archive__grid">{additionalProjects.map(project=><article className="exhibit-plate" id={`case-study-${project.slug}`} key={project.id}>
    <ExhibitProjectCard project={project} href={`/work/${project.slug}?from=work`} />
   </article>)}</div>
  </section>}
  <section className="exhibit-close cta" aria-labelledby="work-next-heading"><div className="exhibit-close__layout"><h2 id="work-next-heading"><SiteText id="e528d94a0986" value={"What could"} source="components/work/WorkExhibition.tsx"/><br/>{' '}<SiteText id="988f7cf2bf62" value={"we make together?"} source="components/work/WorkExhibition.tsx"/></h2><SiteElement component={Link} cmsId="47bcd06c74b8" cmsSource="components/work/WorkExhibition.tsx" href="/contact"><SiteText id="4a3b674fe133" value={"Let’s talk "} source="components/work/WorkExhibition.tsx"/><ArrowUpRight size={32} aria-hidden="true"/></SiteElement></div><svg className="exhibit-close__line" viewBox="0 0 720 160" preserveAspectRatio="none" aria-hidden="true"><path d="M1 130C140 130 183 22 328 22S552 144 719 44"/><circle cx="1" cy="130" r="3"/><circle cx="719" cy="44" r="3"/></svg></section>
 </div>
}
