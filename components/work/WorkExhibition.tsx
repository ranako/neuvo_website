'use client'
import { useLayoutEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { WORK_CASES } from '@/lib/work-cases'
import { WORK_SURFACES } from '@/lib/work-presentation'
import './work-exhibition.css'

export function WorkExhibition(){
 const root=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const media=gsap.matchMedia()
  media.add('(min-width:1024px) and (prefers-reduced-motion:no-preference)',()=>{
   const scenes=Array.from(root.current!.querySelectorAll<HTMLElement>('.exhibit-scene'))
   const measure=()=>scenes.forEach(scene=>{
    const heading=scene.querySelector<HTMLElement>('.exhibit-head')!
    scene.style.setProperty('--work-stack-top',`${78+heading.offsetHeight+12}px`)
   })
   measure()
   scenes.forEach(scene=>{
    const cards=Array.from(scene.querySelectorAll<HTMLElement>('.exhibit-plate'))
    cards.slice(0,-1).forEach((card,index)=>{
     gsap.to(card.querySelector('a'),{scale:.96,opacity:.5,transformOrigin:'center top',ease:'none',scrollTrigger:{trigger:cards[index+1],start:'top 85%',end:()=>`top ${parseFloat(scene.style.getPropertyValue('--work-stack-top'))}px`,scrub:.6,invalidateOnRefresh:true}})
    })
   })
   ScrollTrigger.addEventListener('refreshInit',measure)
   return()=>{ScrollTrigger.removeEventListener('refreshInit',measure);scenes.forEach(scene=>scene.style.removeProperty('--work-stack-top'))}
  },root)
  media.add('(prefers-reduced-motion:no-preference)',()=>{
   root.current!.querySelectorAll<HTMLElement>('.exhibit-scene').forEach(scene=>{
    gsap.from(scene.querySelector('.exhibit-title span'),{yPercent:105,duration:.8,ease:'power3.out',scrollTrigger:{trigger:scene,start:'top 90%',once:true},clearProps:'transform'})
    scene.querySelectorAll<HTMLElement>('.exhibit-plate').forEach(plate=>{
     gsap.fromTo(plate.querySelector('.exhibit-art'),{clipPath:'inset(5% 4% 5% 4% round 12px)'},{clipPath:'inset(0% 0% 0% 0% round 12px)',ease:'none',scrollTrigger:{trigger:plate,start:'top 90%',end:'top 20%',scrub:.7}})
     gsap.fromTo(plate.querySelector('.exhibit-art img'),{yPercent:-2,scale:1.04},{yPercent:2,scale:1.04,ease:'none',scrollTrigger:{trigger:plate,start:'top bottom',end:'bottom top',scrub:.7}})
    })
   })
   gsap.from('.exhibit-close h2',{y:32,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.exhibit-close',start:'top 85%',once:true},clearProps:'transform'})
  },root)
  const sections=Array.from(root.current!.querySelectorAll<HTMLElement>('.exhibit-scene'))
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{
   if(entry.isIntersecting)root.current!.querySelectorAll('.exhibit-nav a').forEach(link=>{if(link.getAttribute('href')===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})
  })},{rootMargin:'-20% 0px -60% 0px'})
  sections.forEach(section=>observer.observe(section))
  const revealHash=()=>{
   let id='';try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
   const target=id?document.getElementById(id):null
   if(target&&root.current?.contains(target))target.scrollIntoView({block:'start',behavior:'instant'})
  }
  let alive=true,frame=0
  document.fonts.ready.then(()=>{if(alive){ScrollTrigger.refresh();frame=requestAnimationFrame(revealHash)}})
  return()=>{alive=false;cancelAnimationFrame(frame);observer.disconnect();media.revert()}
 },[])
 return <div ref={root} className="work-exhibition">
  <nav className="exhibit-nav" aria-label="Work disciplines"><span>Selected perspectives</span><div>{WORK_PROGRAMMES.map(category=><a href={`#${category.id}`} key={category.id}>{category.short}</a>)}</div></nav>
  {WORK_PROGRAMMES.map((category)=><section className={`exhibit-scene exhibit-scene--${category.id}`} id={category.id} key={category.id} aria-labelledby={`exhibit-${category.id}`}>
   <div className="exhibit-stage">
    {category.projects.map(slug=>WORK_PROGRAMMES.find(item=>(item.projects as readonly string[]).includes(slug))?.id===category.id?<span className="exhibit-anchor" id={slug} key={slug} aria-hidden="true"/>:null)}
    {category.projects.slice(2).map(slug=><span className="exhibit-anchor" id={`${category.id}-${slug}`} key={slug} aria-hidden="true"/>)}
    <header className="exhibit-head"><div><h2 className="exhibit-title" id={`exhibit-${category.id}`}><span>{category.short==='Web'?'Web design.':category.short==='Apps'?'App design.':category.title+'.'}</span></h2><p className="exhibit-note">{category.note}</p></div><Link className="exhibit-more" href={`/work/category/${category.id}`}><span>Explore more projects</span><ArrowUpRight size={20}/></Link></header>
    <div className="exhibit-plates">{category.projects.slice(0,2).map(slug=>{const project=WORK_CASES.find(item=>item.slug===slug)!;return <article key={slug} className="exhibit-plate exhibit-primary" id={`${category.id}-${slug}`}>
     <Link href={`/work/${slug}?from=${category.id}`} data-project-expand="true" aria-label={`Explore ${project.title} / ${category.title}`}><div className="work-gallery__art exhibit-art" style={{backgroundColor:WORK_SURFACES[slug]}}><Image src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width:767px) 90vw, 89vw"/></div><div className="exhibit-caption"><h3>{project.title}</h3><span>View project <ArrowUpRight size={20}/></span></div></Link>
    </article>})}</div>
    <div className="exhibit-summary"><p>{category.description}</p><span>{category.projects.length} projects in this collection</span></div>
   </div>
  </section>)}
  <section className="exhibit-close cta"><h2>What could<br/>we make together?</h2><Link href="/contact">Let’s talk <ArrowRight size={26}/></Link></section>
 </div>
}
