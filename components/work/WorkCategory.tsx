'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { projectLists } from '@/lib/studio/collections'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'

import { useLayoutEffect,useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft,ArrowUpRight,ArrowRight } from 'lucide-react'
import { gsap,ScrollTrigger } from '@/lib/gsap'
import { WORK_SURFACES,WORK_NOTES } from '@/lib/work-presentation'
import { ContactCursor } from '@/components/contact/ContactCursor'
import './work-gallery.css'
import './work-programmes.css'
import { ProjectHoverVideo } from './ProjectHoverVideo'
import './work-category.css'
export function WorkCategory({categoryId}:{categoryId:string}){
 const collections=useSiteCollections()
 const {projects:WORK_CASES,programmes:WORK_PROGRAMMES}=projectLists(collections)
 const category=WORK_PROGRAMMES.find(item=>item.id===categoryId)!
 const root=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  if (!location.hash) window.dispatchEvent(new Event('neuvo:scroll-to-top'))
  const media=gsap.matchMedia()
  media.add('(min-width:1024px) and (prefers-reduced-motion:no-preference)',()=>{
   const cards=gsap.utils.toArray<HTMLElement>('.category-project',root.current!)
   cards.slice(0,-1).forEach((card,index)=>{
    gsap.to(card.querySelector('a'),{scale:.96,opacity:.5,transformOrigin:'center top',ease:'none',scrollTrigger:{trigger:cards[index+1],start:'top 85%',end:'top 110px',scrub:.6,invalidateOnRefresh:true}})
   })
  },root)
  media.add('(prefers-reduced-motion:no-preference)',()=>{
   gsap.from('.category-intro h1,.category-intro>p',{y:32,opacity:0,stagger:.08,duration:.8,ease:'power3.out',clearProps:'transform,opacity'})
   gsap.utils.toArray<HTMLElement>('.category-project',root.current!).forEach(card=>{
    gsap.from(card,{y:24,opacity:0,duration:.7,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 94%',once:true},clearProps:'transform,opacity'})
    gsap.fromTo(card.querySelector('.category-image'),{yPercent:-2,scale:1.04},{yPercent:2,scale:1.04,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:.6}})
   })
  },root)
  let alive=true
  document.fonts.ready.then(()=>{if(alive)ScrollTrigger.refresh()})
  return()=>{alive=false;media.revert()}
 },[category.id])
 const next=WORK_PROGRAMMES[(WORK_PROGRAMMES.findIndex(item=>item.id===category.id)+1)%WORK_PROGRAMMES.length]
 return <div ref={root} className="work-gallery work-gallery--programmes work-category"><ContactCursor variant="work"/>
  <section id={category.id} aria-labelledby="category-heading">
   <header className="category-brand"><SiteElement component={Link} cmsId="3d54ceb4dead" cmsSource="components/work/WorkCategory.tsx" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="e0345e4c30a4" cmsSource="components/work/WorkCategory.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority/></SiteElement></header>
   <div className="category-intro"><SiteElement component={Link} cmsId="ffed4820736f" cmsSource="components/work/WorkCategory.tsx" className="category-back" href={`/work#${category.id}`}><ArrowLeft size={17}/> <SiteText id="577bd9fa1cf7" value={" All work"} source="components/work/WorkCategory.tsx"/></SiteElement><h1 id="category-heading"><SiteText id="5bcd07c08aeb" value={category.title} source="components/work/WorkCategory.tsx"/></h1><p><SiteText id="106588b3f853" value={category.description} source="components/work/WorkCategory.tsx"/></p><div className="category-meta"><span>{category.projects.length} <SiteText id="a9828dc76dda" value={" projects"} source="components/work/WorkCategory.tsx"/></span><span><SiteText id="a787091b833e" value={category.note} source="components/work/WorkCategory.tsx"/></span></div></div>
   <nav className="category-nav" aria-label="Project categories">{WORK_PROGRAMMES.map(item=><SiteElement cmsInstance={item.id} component={Link} cmsId="7c453dc5fb3e" cmsSource="components/work/WorkCategory.tsx" href={`/work/category/${item.id}`} key={item.id} aria-current={item.id===category.id?'page':undefined}><SiteText id="592cd1a703c3" value={item.short} source="components/work/WorkCategory.tsx"/></SiteElement>)}</nav>
   <div className="category-projects">{category.projects.map(slug=>{const project=WORK_CASES.find(item=>item.slug===slug)!;return <article key={slug} className="category-project" id={slug}><SiteElement cmsInstance={slug} component={Link} cmsId="a1afb629bc58" cmsSource="components/work/WorkCategory.tsx" href={`/work/${slug}?from=${category.id}&collection=1`} data-project-expand="true"><div className="work-gallery__art category-art" style={{backgroundColor:WORK_SURFACES[slug]}}><div className="category-image"><SiteElement cmsInstance={slug} component={Image} cmsId="14052e3f7569" cmsSource="components/work/WorkCategory.tsx" src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width:767px) 88vw, 62vw"/>{project.coverVideo && <ProjectHoverVideo src={project.coverVideo} />}</div></div><div className="category-caption"><div><h2><SiteText id="1784fc68486f" value={project.title} source="components/work/WorkCategory.tsx"/></h2><p><SiteText id="aacac544bef9" value={WORK_NOTES[slug]||project.description} source="components/work/WorkCategory.tsx"/></p></div><ArrowUpRight size={28}/></div></SiteElement></article>})}</div>
  </section>
  <section className="category-next cta"><p><SiteText id="2ce17f1152b6" value={"Keep exploring"} source="components/work/WorkCategory.tsx"/></p><SiteElement component={Link} cmsId="c79512d581aa" cmsSource="components/work/WorkCategory.tsx" href={`/work/category/${next.id}`}><SiteText id="4b850348a76b" value={next.title} source="components/work/WorkCategory.tsx"/><ArrowRight size={32}/></SiteElement><SiteElement component={Link} cmsId="771ffd35fddc" cmsSource="components/work/WorkCategory.tsx" className="category-back" href="/work"><ArrowLeft size={17}/> <SiteText id="fcc86b55f85a" value={" All work"} source="components/work/WorkCategory.tsx"/></SiteElement></section>
 </div>
}
