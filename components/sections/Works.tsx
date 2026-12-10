'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, GithubLogo, BehanceLogo, Globe, X } from '@phosphor-icons/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ProjectCard } from '@/components/works/ProjectCard'
import { ProjectCursor } from '@/components/works/ProjectCursor'
import { PROJECTS, type Project } from '@/lib/works'
import './works.css'

export function Works() {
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
          gsap.set(plane, { x: distance * plane.offsetWidth * .94, y: Math.min(depth, 2) * 14, z: -Math.min(depth, 3) * 160, rotationY: Math.max(-22, Math.min(22, distance * -14)), rotationZ: 0, autoAlpha: Math.max(0, 1 - depth * .38), zIndex: 20 - Math.round(depth * 4), force3D: true })
          gsap.set(artwork[i], { xPercent: Math.max(-4, Math.min(4, distance * 3)), scale: 1.07 })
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
  }, [])

  const showProject = (index: number, instant = false) => {
    navigateProject.current(index, instant)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <section ref={section} id="works" className="works-gallery works-depth font-grotesk" aria-labelledby="works-heading">
        <div className="works-sticky-stage">
        <header className="works-header">
          <p><span className="works-status-dot"/> Selected work <span className="works-edition">/ 01—{String(PROJECTS.length).padStart(2,'0')}</span></p>
          <div className="works-heading-row"><h2 id="works-heading">Ideas made <span>tangible.</span></h2><p className="works-intro">Identity, digital and motion.<br />A closer look at what we make.</p></div>
        </header>
        <div className="works-depth-viewport"><div ref={track} className="works-track works-camera">
          {PROJECTS.map((project, i) => (
            <div className="works-project-plane" key={project.slug}>
            <Dialog.Trigger asChild>
              <ProjectCard project={project} onFocus={event => { if (event.currentTarget.matches(':focus-visible') && activeIndex.current !== i) showProject(i, true) }} onClick={(event) => { activeTrigger.current = event.currentTarget; setSelected(project) }} />
            </Dialog.Trigger>
            </div>
          ))}
        </div></div>
        <div className="works-footer"><span className="works-depth-note">Identity, digital & motion<span>Scroll to explore the collection</span></span><div className="works-depth-navigation"><button aria-label="Previous selected project" disabled={active === 0} onClick={event=>showProject(active-1,event.detail===0)}><ArrowLeft size={18}/></button><span aria-live="polite">{String(active+1).padStart(2,'0')}<small> / {String(PROJECTS.length).padStart(2,'0')}</small></span><button aria-label="Next selected project" disabled={active === PROJECTS.length-1} onClick={event=>showProject(active+1,event.detail===0)}><ArrowRight size={18}/></button></div><span className="works-signature">Made by Neuvo</span></div>
        </div>
      </section>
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
