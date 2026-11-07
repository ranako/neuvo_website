'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import * as Dialog from '@radix-ui/react-dialog'
import { GithubLogo, BehanceLogo, Globe, X } from '@phosphor-icons/react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ProjectCard } from '@/components/works/ProjectCard'
import { ProjectCursor } from '@/components/works/ProjectCursor'
import { PROJECTS, type Project } from '@/lib/works'
import './works.css'

export function Works() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const activeTrigger = useRef<HTMLButtonElement | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: true }))
    return () => { window.dispatchEvent(new CustomEvent('neuvo:scroll-lock', { detail: false })) }
  }, [open])

  useLayoutEffect(() => {
    if (!section.current || !track.current) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => Math.max(0, track.current!.scrollWidth - section.current!.clientWidth)
      const timeline = gsap.timeline({ scrollTrigger: {
        trigger: section.current, start: 'top top', end: () => `+=${distance() + window.innerHeight}`,
        pin: true, scrub: 0.6, invalidateOnRefresh: true,
      } })
      timeline.to(track.current, { x: () => -distance(), duration: 1, ease: 'none' }, 0)
      timeline.fromTo('.work-art-drift', { xPercent: -4 }, { xPercent: 4, duration: 1, ease: 'none' }, 0)
      timeline.to({}, { duration: () => window.innerHeight / Math.max(distance(), 1) })
    }, section)
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    observer.observe(track.current)
    return () => { observer.disconnect(); mm.revert() }
  }, [])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <section ref={section} id="works" className="works-gallery font-grotesk" aria-labelledby="works-heading">
        <header className="works-header">
          <p>Selected work</p>
          <h2 id="works-heading">Ideas made <span>tangible.</span></h2>
        </header>
        <div ref={track} className="works-track">
          {PROJECTS.map((project) => (
            <Dialog.Trigger asChild key={project.slug}>
              <ProjectCard project={project} onClick={(event) => { activeTrigger.current = event.currentTarget; setSelected(project) }} />
            </Dialog.Trigger>
          ))}
        </div>
        <div className="works-footer"><span>Identity, digital & motion</span><span>Made by Neuvo</span></div>
      </section>
      <Dialog.Portal>
        <Dialog.Overlay className="work-overlay" />
        <Dialog.Content className="work-dialog font-grotesk" data-lenis-prevent onCloseAutoFocus={(event) => { event.preventDefault(); activeTrigger.current?.focus({ preventScroll: true }) }}>
          <Dialog.Close className="work-close" aria-label="Close project"><X size={22} weight="regular" /></Dialog.Close>
          {selected && <>
            <div className="work-dialog-art"><Image src={selected.image} alt={`${selected.title} project artwork`} fill sizes="(max-width: 767px) 94vw, 60vw" className="object-cover" /></div>
            <div className="work-dialog-info">
              <Dialog.Title>{selected.title}</Dialog.Title>
              <Dialog.Description>{selected.subtitle.replace(' - ', ' / ').replace(' ,', ', ')}</Dialog.Description>
              <div className="work-links">
                {([
                  { label: 'GitHub', url: selected.githubUrl, icon: <GithubLogo size={20} /> },
                  { label: 'Behance', url: selected.behanceUrl, icon: <BehanceLogo size={20} /> },
                  { label: 'Live site', url: selected.liveUrl, icon: <Globe size={20} /> },
                ]).map(({ label, url, icon }) => url ? <a key={label} data-cursor-label={label === 'Live site' ? 'Site' : label} href={url} target="_blank" rel="noopener noreferrer">{label}<span className="work-link-icon" aria-hidden="true">{icon}</span></a> : <button key={label} type="button" aria-disabled="true" data-cursor-label={label === 'Live site' ? 'Site' : label} title={`${label} link has not been added`}>{label}<span className="work-link-icon" aria-hidden="true">{icon}</span></button>)}
              </div>
              {(!selected.githubUrl || !selected.behanceUrl || !selected.liveUrl) && <p className="work-link-note">Project links will be available soon.</p>}
            </div>
          </>}
        </Dialog.Content>
      </Dialog.Portal>
      <ProjectCursor open={open} />
    </Dialog.Root>
  )
}

export default Works
