'use client'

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
          <Link className="portfolio-brand" href="/" aria-label="Neuvo Haus home"><Image src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority/></Link>
          <p className="portfolio-eyebrow">Neuvo Haus / Selected work</p>
          <div className="portfolio-hero-layout">
            <h1 id="portfolio-heading"><span className="portfolio-heading-line"><span>Ideas, made</span></span><span className="portfolio-heading-line"><span>tangible.</span></span></h1>
            <div className="portfolio-hero-note"><span className="portfolio-count">{String(PROJECTS.length).padStart(2,'0')}<small>Selected projects</small></span><p>Identity, digital and motion.<br/>Different expressions.<br/>One considered approach.</p></div>
          </div>
          <div className="portfolio-directory"><span>From the first idea to the final detail.</span><a href="#work-collection">Explore the collection <ArrowDown size={19} aria-hidden="true"/></a></div>
        </header>
        <div id="work-collection" className="portfolio-collection" ref={track}>
          {PROJECTS.map((project,i)=><article className="portfolio-item" key={project.slug}>
            <p className="portfolio-item-index"><span>{String(i+1).padStart(2,'0')} / {i===0?'In focus':'Selected project'}</span><span>Neuvo Haus</span></p>
            {projectTrigger(project,i)}
          </article>)}
        </div>
        <div className="portfolio-contact"><div><p className="portfolio-eyebrow">The next idea could be yours.</p><h2>Something in mind?<br/><span>Let’s give it shape.</span></h2></div><Link href="/contact">Start a conversation <ArrowUpRight size={24} aria-hidden="true"/></Link></div>
      </section>:<section ref={section} id="works" className="works-gallery works-depth works-exhibit font-grotesk" aria-labelledby="works-heading">
        <div className="works-sticky-stage">
        <header className="works-header">
          <p><span className="works-status-dot"/> Selected work <span className="works-edition">/ The collection</span></p>
          <div className="works-heading-row"><h2 id="works-heading">Ideas made<br/><span>tangible.</span></h2><p className="works-intro">A few different ways{' '}<br/>to make an idea matter.</p></div>
          <div className="works-exhibit-counter" aria-hidden="true"><span>{String(active+1).padStart(2,'0')}</span><span>/ {String(PROJECTS.length).padStart(2,'0')}</span></div>
          <nav className="works-exhibit-index" aria-label="Selected project index">
            {PROJECTS.map((project,i)=><button key={project.slug} onClick={event=>showProject(i,event.detail===0)} aria-current={active===i?'true':undefined}><span>{String(i+1).padStart(2,'0')}</span><span>{project.title}</span><ArrowUpRight size={16} aria-hidden="true"/></button>)}
          </nav>
        </header>
        <div className="works-depth-viewport"><div ref={track} className="works-track works-camera">
          {PROJECTS.map((project, i) => (
            <div className="works-project-plane" key={project.slug}>
            {projectTrigger(project,i)}
            </div>
          ))}
        </div></div>
        <div className="works-footer"><span className="works-depth-note">Identity, digital & motion<span>Scroll to the next project</span></span><div className="works-depth-navigation"><button aria-label="Previous selected project" disabled={active === 0} onClick={event=>showProject(active-1,event.detail===0)}><ArrowLeft size={18}/></button><span aria-live="polite">{String(active+1).padStart(2,'0')}<small> / {String(PROJECTS.length).padStart(2,'0')}</small></span><button aria-label="Next selected project" disabled={active === PROJECTS.length-1} onClick={event=>showProject(active+1,event.detail===0)}><ArrowRight size={18}/></button></div><Link className="works-exhibit-all" href="/work">All selected work <ArrowUpRight size={18} aria-hidden="true"/></Link></div>
        </div>
      </section>}
      <Dialog.Portal>
        <Dialog.Overlay className="work-overlay" />
        <Dialog.Content className="work-dialog work-detail font-grotesk" data-lenis-prevent onCloseAutoFocus={(event) => { event.preventDefault(); activeTrigger.current?.focus({ preventScroll: true }) }}>
          <header className="work-detail-header"><span>Neuvo Haus / Selected work</span><span>{selected ? String(PROJECTS.findIndex(project=>project.slug===selected.slug)+1).padStart(2,'0') : '01'} / {String(PROJECTS.length).padStart(2,'0')}</span><Dialog.Close className="work-close" aria-label="Close project"><X size={20} weight="regular" /></Dialog.Close></header>
          {selected && <div className="work-detail-layout">
            <div className="work-dialog-art"><Image src={selected.image} alt={`${selected.title} project artwork`} fill sizes="(max-width: 767px) 94vw, 60vw" className="object-contain" /></div>
            <div className="work-dialog-info">
              <p className="work-detail-eyebrow">Project overview</p>
              <Dialog.Title>{selected.title}</Dialog.Title>
              <Dialog.Description>{selected.subtitle.replace(' - ', ' / ').replace(' ,', ', ')}</Dialog.Description>
              <div className="work-links">
                {([
                  { label: 'GitHub', url: selected.githubUrl, icon: <GithubLogo size={20} /> },
                  { label: 'Behance', url: selected.behanceUrl, icon: <BehanceLogo size={20} /> },
                  { label: 'Live site', url: selected.liveUrl, icon: <Globe size={20} /> },
                ]).filter(link => Boolean(link.url)).map(({ label, url, icon }) => url ? <a key={label} data-cursor-label={label === 'Live site' ? 'Site' : label} href={url} target="_blank" rel="noopener noreferrer">{label}<span className="work-link-icon" aria-hidden="true">{icon}</span></a> : <button key={label} type="button" aria-disabled="true" data-cursor-label={label === 'Live site' ? 'Site' : label} title={`${label} link has not been added`}>{label}<span className="work-link-icon" aria-hidden="true">{icon}</span></button>)}
              </div>
              {(!selected.githubUrl && !selected.behanceUrl && !selected.liveUrl) && <p className="work-link-note">External project links have not been added yet.</p>}
              <div className="work-detail-navigation"><button aria-label="Previous project detail" disabled={PROJECTS.findIndex(project=>project.slug===selected.slug)===0} onClick={()=>setSelected(PROJECTS[PROJECTS.findIndex(project=>project.slug===selected.slug)-1])}><ArrowLeft size={18}/>Previous</button><button aria-label="Next project detail" disabled={PROJECTS.findIndex(project=>project.slug===selected.slug)===PROJECTS.length-1} onClick={()=>setSelected(PROJECTS[PROJECTS.findIndex(project=>project.slug===selected.slug)+1])}>Next<ArrowRight size={18}/></button></div>
            </div>
          </div>}
        </Dialog.Content>
      </Dialog.Portal>
      <ProjectCursor open={open} />
    </Dialog.Root>
  )
}

export default Works
