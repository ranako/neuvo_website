'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, GithubLogo, BehanceLogo, Globe, X } from '@phosphor-icons/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ProjectCard } from '@/components/works/ProjectCard'
import { ProjectCursor } from '@/components/works/ProjectCursor'
import { PROJECTS, type Project } from '@/lib/works'
import './works.css'
import './work-portfolio.css'
import './home-work-exhibit.css'

export function Works({variant='section'}:{variant?:'section'|'page'}) {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const activeIndex = useRef(0)
  const modalOpen = useRef(false)
  const navigateProject = useRef<(index: number, instant?: boolean) => void>(() => {})
  const activeTrigger = useRef<HTMLButtonElement | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    modalOpen.current = open
    if (!open) return
    window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: true }))
    return () => { window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: false })) }
  }, [open])

  useLayoutEffect(() => {
    if (!section.current || !track.current) return
    if(variant==='page'){
      const media=gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)',()=>{
        gsap.fromTo('.portfolio-heading-line>span',{yPercent:110},{yPercent:0,duration:.85,stagger:.1,ease:'power3.out'})
        gsap.utils.toArray<HTMLElement>('.portfolio-item',section.current!).forEach(item=>{
          gsap.fromTo(item,{y:32,autoAlpha:0},{y:0,autoAlpha:1,duration:.7,ease:'power3.out',scrollTrigger:{trigger:item,start:'top 92%',once:true}})
          gsap.fromTo(item.querySelector('.work-art-drift'),{yPercent:-3,scale:1.08},{yPercent:3,scale:1.08,ease:'none',scrollTrigger:{trigger:item,start:'top bottom',end:'bottom top',scrub:true}})
        })
      },section)
      return()=>media.revert()
    }
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const planes = Array.from(track.current!.querySelectorAll<HTMLElement>('.works-project-plane'))
      const artwork = planes.map(plane => plane.querySelector('.work-art-drift'))
      const draw = (progress: number) => {
        const position = progress * (PROJECTS.length - 1)
        const next = Math.round(position)
        if (next !== activeIndex.current) { activeIndex.current = next; setActive(next) }
        planes.forEach((plane, i) => {
          const distance = i - position
          const depth = Math.abs(distance)
          gsap.set(plane, {
            x:distance<0?distance*18:0,
            y:distance>=0?Math.min(distance,2)*plane.offsetHeight*.94:distance*plane.offsetHeight*.28,
            z:-Math.min(depth,3)*100,
            rotationX:distance>0?Math.min(distance,2)*-5:0,
            rotationY:0,rotationZ:distance<0?Math.max(-4,distance*3):0,
            autoAlpha:Math.max(0,1-depth*(distance<0?1.2:.7)),
            zIndex:20-i,force3D:true,
          })
          gsap.set(artwork[i], { yPercent: Math.max(-3, Math.min(3, distance * 3)), scale: 1.06 })
          // Neighbouring projects remain visible previews; keyboard focus still reaches every card.
          plane.dataset.focused = i === next ? 'true' : 'false'
        })
      }
      draw(0)
      const area = section.current!
      let moving = false
      let gestureUntil = 0
      let transition: gsap.core.Tween | undefined
      const bounds = () => {
        const top = window.scrollY + area.getBoundingClientRect().top
        return { top, distance: area.offsetHeight - window.innerHeight }
      }
      const go = (index: number, instant = false) => {
        transition?.kill()
        const { top, distance } = bounds()
        const target = top + distance * Math.max(0, Math.min(PROJECTS.length - 1, index)) / (PROJECTS.length - 1)
        moving = true
        window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: true }))
        transition = gsap.to(window, { scrollTo: { y: target, autoKill: false }, duration: instant ? 0 : .65, ease: 'power3.inOut', onComplete: () => {
          moving = false
          window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: modalOpen.current }))
        } })
      }
      navigateProject.current = go
      ScrollTrigger.create({ trigger: area, start: 'top top', end: 'bottom bottom', onUpdate: self => draw(self.progress), onRefresh: self => draw(self.progress) })
      const onWheel = (event: WheelEvent) => {
        if (modalOpen.current || event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return
        const { top, distance } = bounds()
        const y = window.scrollY
        const direction = Math.sign(event.deltaY)
        if (!direction || y < top - 2 || y > top + distance + 2) return
        const now = performance.now()
        const continuing = now < gestureUntil
        if (!moving && !continuing && ((direction < 0 && activeIndex.current === 0) || (direction > 0 && activeIndex.current === PROJECTS.length - 1))) return
        event.preventDefault()
        event.stopImmediatePropagation()
        gestureUntil = now + 200
        if (moving || continuing) return
        go(activeIndex.current + direction)
      }
      window.addEventListener('wheel', onWheel, { passive: false, capture: true })
      return () => {
        window.removeEventListener('wheel', onWheel, true)
        transition?.kill()
        navigateProject.current = () => {}
        if (moving) window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: false }))
      }
    }, section)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('resize', refresh)
    let mounted = true
    document.fonts.ready.then(() => { if (mounted) refresh() })
    return () => { mounted = false; window.removeEventListener('resize', refresh); mm.revert() }
  }, [variant])

  const showProject = (index: number, instant = false) => {
    navigateProject.current(index, instant)
  }

  const projectTrigger=(project:Project,i:number)=><Dialog.Trigger asChild>
    <ProjectCard project={project} onFocus={event => { if (variant==='section' && event.currentTarget.matches(':focus-visible') && activeIndex.current !== i) showProject(i, true) }} onClick={(event) => { activeTrigger.current = event.currentTarget; setSelected(project) }} />
  </Dialog.Trigger>

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {variant==='page'?<section ref={section} id="works" className="work-portfolio font-grotesk" aria-labelledby="portfolio-heading">
        <header className="portfolio-hero">
          <SiteElement component={Link} cmsId="40fe4427ef9f" cmsSource="components/sections/Works.tsx" className="portfolio-brand" href="/" aria-label="Neuvo Haus home"><SiteElement component={Image} cmsId="db51217bc86e" cmsSource="components/sections/Works.tsx" src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority/></SiteElement>
          <p className="portfolio-eyebrow"><SiteText id="6227283b655c" value={"Neuvo Haus / Selected work"} source="components/sections/Works.tsx"/></p>
          <div className="portfolio-hero-layout">
            <h1 id="portfolio-heading"><span className="portfolio-heading-line"><span><SiteText id="2bebc9829ee5" value={"Ideas, made"} source="components/sections/Works.tsx"/></span></span><span className="portfolio-heading-line"><span><SiteText id="70510a5f0ec0" value={"tangible."} source="components/sections/Works.tsx"/></span></span></h1>
            <div className="portfolio-hero-note"><span className="portfolio-count"><SiteText id="80ead76e0572" value={String(PROJECTS.length).padStart(2,'0')} source="components/sections/Works.tsx"/><small><SiteText id="ae53100bf6c3" value={"Selected projects"} source="components/sections/Works.tsx"/></small></span><p><SiteText id="c019416d099f" value={"Identity, digital and motion."} source="components/sections/Works.tsx"/><br/><SiteText id="99102ff73e87" value={"Different expressions."} source="components/sections/Works.tsx"/><br/><SiteText id="905ace37d374" value={"One considered approach."} source="components/sections/Works.tsx"/></p></div>
          </div>
          <div className="portfolio-directory"><span><SiteText id="773cbbb0f05c" value={"From the first idea to the final detail."} source="components/sections/Works.tsx"/></span><SiteElement component={"a"} cmsId="59d1bc92a9cc" cmsSource="components/sections/Works.tsx" href="#work-collection"><SiteText id="bd9f486a2aa0" value={"Explore the collection "} source="components/sections/Works.tsx"/><ArrowDown size={19} aria-hidden="true"/></SiteElement></div>
        </header>
        <div id="work-collection" className="portfolio-collection" ref={track}>
          {PROJECTS.map((project,i)=><article className="portfolio-item" key={project.slug}>
            <p className="portfolio-item-index"><span><SiteText id="525f74abf573" value={String(i+1).padStart(2,'0')} source="components/sections/Works.tsx"/> <SiteText id="c798ef61c955" value={" / "} source="components/sections/Works.tsx"/><SiteText id="c8e42d39dce0" value={i===0?'In focus':'Selected project'} source="components/sections/Works.tsx"/></span><span><SiteText id="5d7bc1d7414b" value={"Neuvo Haus"} source="components/sections/Works.tsx"/></span></p>
            {projectTrigger(project,i)}
          </article>)}
        </div>
        <div className="portfolio-contact"><div><p className="portfolio-eyebrow"><SiteText id="25587e21481b" value={"The next idea could be yours."} source="components/sections/Works.tsx"/></p><h2><SiteText id="11baa904fde9" value={"Something in mind?"} source="components/sections/Works.tsx"/><br/><span><SiteText id="1e20a8fb6f3c" value={"Let’s give it shape."} source="components/sections/Works.tsx"/></span></h2></div><SiteElement component={Link} cmsId="592b16f0ca79" cmsSource="components/sections/Works.tsx" href="/contact"><SiteText id="37cbac580503" value={"Start a conversation "} source="components/sections/Works.tsx"/><ArrowUpRight size={24} aria-hidden="true"/></SiteElement></div>
      </section>:<section ref={section} id="works" className="works-gallery works-depth works-exhibit font-grotesk" aria-labelledby="works-heading">
        <div className="works-sticky-stage">
        <header className="works-header">
          <p><span className="works-status-dot"/> <SiteText id="fa775e7e88e3" value={" Selected work "} source="components/sections/Works.tsx"/><span className="works-edition"><SiteText id="5f3f684ba644" value={"/ The collection"} source="components/sections/Works.tsx"/></span></p>
          <div className="works-heading-row"><h2 id="works-heading"><SiteText id="b2e0ea488421" value={"Ideas made"} source="components/sections/Works.tsx"/><br/><span><SiteText id="5a95298a8064" value={"tangible."} source="components/sections/Works.tsx"/></span></h2><p className="works-intro"><SiteText id="17eaa7f40b90" value={"A few different ways"} source="components/sections/Works.tsx"/><SiteText id="fd967b8d688f" value={' '} source="components/sections/Works.tsx"/><br/><SiteText id="d832f99046f1" value={"to make an idea matter."} source="components/sections/Works.tsx"/></p></div>
          <div className="works-exhibit-counter" aria-hidden="true"><span><SiteText id="6b4826bfab04" value={String(active+1).padStart(2,'0')} source="components/sections/Works.tsx"/></span><span><SiteText id="0f608af5f640" value={"/ "} source="components/sections/Works.tsx"/><SiteText id="113ed11449b4" value={String(PROJECTS.length).padStart(2,'0')} source="components/sections/Works.tsx"/></span></div>
          <nav className="works-exhibit-index" aria-label="Selected project index">
            {PROJECTS.map((project,i)=><button key={project.slug} onClick={event=>showProject(i,event.detail===0)} aria-current={active===i?'true':undefined}><span><SiteText id="384e5d1271bf" value={String(i+1).padStart(2,'0')} source="components/sections/Works.tsx"/></span><span><SiteText id="b35ab15f04d7" value={project.title} source="components/sections/Works.tsx"/></span><ArrowUpRight size={16} aria-hidden="true"/></button>)}
          </nav>
        </header>
        <div className="works-depth-viewport"><div ref={track} className="works-track works-camera">
          {PROJECTS.map((project, i) => (
            <div className="works-project-plane" key={project.slug}>
            {projectTrigger(project,i)}
            </div>
          ))}
        </div></div>
        <div className="works-footer"><span className="works-depth-note"><SiteText id="f0a5fdf78d11" value={"Identity, digital & motion"} source="components/sections/Works.tsx"/><span><SiteText id="7a4fa52c8f9a" value={"Scroll to the next project"} source="components/sections/Works.tsx"/></span></span><div className="works-depth-navigation"><button aria-label="Previous selected project" disabled={active === 0} onClick={event=>showProject(active-1,event.detail===0)}><ArrowLeft size={18}/></button><span aria-live="polite"><SiteText id="166d82001c2b" value={String(active+1).padStart(2,'0')} source="components/sections/Works.tsx"/><small> <SiteText id="6b293e3cab43" value={" / "} source="components/sections/Works.tsx"/><SiteText id="a426f1d51828" value={String(PROJECTS.length).padStart(2,'0')} source="components/sections/Works.tsx"/></small></span><button aria-label="Next selected project" disabled={active === PROJECTS.length-1} onClick={event=>showProject(active+1,event.detail===0)}><ArrowRight size={18}/></button></div><SiteElement component={Link} cmsId="4a2317889054" cmsSource="components/sections/Works.tsx" className="works-exhibit-all" href="/work"><SiteText id="00e4b5b6f2db" value={"All selected work "} source="components/sections/Works.tsx"/><ArrowUpRight size={18} aria-hidden="true"/></SiteElement></div>
        </div>
      </section>}
      <Dialog.Portal>
        <Dialog.Overlay className="work-overlay" />
        <Dialog.Content className="work-dialog work-detail font-grotesk" data-lenis-prevent onCloseAutoFocus={(event) => { event.preventDefault(); activeTrigger.current?.focus({ preventScroll: true }) }}>
          <header className="work-detail-header"><span><SiteText id="5c253f43f7fd" value={"Neuvo Haus / Selected work"} source="components/sections/Works.tsx"/></span><span><SiteText id="9eeb4044c568" value={selected ? String(PROJECTS.findIndex(project=>project.slug===selected.slug)+1).padStart(2,'0') : '01'} source="components/sections/Works.tsx"/> <SiteText id="2b1174eec2fc" value={" / "} source="components/sections/Works.tsx"/><SiteText id="1d8395f25d6e" value={String(PROJECTS.length).padStart(2,'0')} source="components/sections/Works.tsx"/></span><Dialog.Close className="work-close" aria-label="Close project"><X size={20} weight="regular" /></Dialog.Close></header>
          {selected && <div className="work-detail-layout">
            <div className="work-dialog-art"><SiteElement component={Image} cmsId="8957d4f962d6" cmsSource="components/sections/Works.tsx" src={selected.image} alt={`${selected.title} project artwork`} fill sizes="(max-width: 767px) 94vw, 60vw" className="object-contain" /></div>
            <div className="work-dialog-info">
              <p className="work-detail-eyebrow"><SiteText id="06027e824a69" value={"Project overview"} source="components/sections/Works.tsx"/></p>
              <Dialog.Title><SiteText id="7333a03f4705" value={selected.title} source="components/sections/Works.tsx"/></Dialog.Title>
              <Dialog.Description><SiteText id="90a85ae43577" value={selected.subtitle.replace(' - ', ' / ').replace(' ,', ', ')} source="components/sections/Works.tsx"/></Dialog.Description>
              <div className="work-links">
                {([
                  { label: 'GitHub', url: selected.githubUrl, icon: <GithubLogo size={20} /> },
                  { label: 'Behance', url: selected.behanceUrl, icon: <BehanceLogo size={20} /> },
                  { label: 'Live site', url: selected.liveUrl, icon: <Globe size={20} /> },
                ]).filter(link => Boolean(link.url)).map(({ label, url, icon }) => url ? <SiteElement cmsInstance={label} component={"a"} cmsId="e38107f2a989" cmsSource="components/sections/Works.tsx" key={label} data-cursor-label={label === 'Live site' ? 'Site' : label} href={url} target="_blank" rel="noopener noreferrer"><SiteText id="ef78283a6b18" value={label} source="components/sections/Works.tsx"/><span className="work-link-icon" aria-hidden="true">{icon}</span></SiteElement> : <button key={label} type="button" aria-disabled="true" data-cursor-label={label === 'Live site' ? 'Site' : label} title={`${label} link has not been added`}><SiteText id="fafc00a97830" value={label} source="components/sections/Works.tsx"/><span className="work-link-icon" aria-hidden="true">{icon}</span></button>)}
              </div>
              {(!selected.githubUrl && !selected.behanceUrl && !selected.liveUrl) && <p className="work-link-note"><SiteText id="ffb9fa71b5c6" value={"External project links have not been added yet."} source="components/sections/Works.tsx"/></p>}
              <div className="work-detail-navigation"><button aria-label="Previous project detail" disabled={PROJECTS.findIndex(project=>project.slug===selected.slug)===0} onClick={()=>setSelected(PROJECTS[PROJECTS.findIndex(project=>project.slug===selected.slug)-1])}><ArrowLeft size={18}/><SiteText id="2b5dd3dbc18c" value={"Previous"} source="components/sections/Works.tsx"/></button><button aria-label="Next project detail" disabled={PROJECTS.findIndex(project=>project.slug===selected.slug)===PROJECTS.length-1} onClick={()=>setSelected(PROJECTS[PROJECTS.findIndex(project=>project.slug===selected.slug)+1])}><SiteText id="60984fa02b43" value={"Next"} source="components/sections/Works.tsx"/><ArrowRight size={18}/></button></div>
            </div>
          </div>}
        </Dialog.Content>
      </Dialog.Portal>
      <ProjectCursor open={open} />
    </Dialog.Root>
  )
}

export default Works
