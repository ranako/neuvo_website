'use client'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { projectLinkFields, webLink } from '@/lib/studio/external-links'
import type { WorkCase } from '@/lib/work-cases'
import { SilentMediaVideo } from '@/components/ui/SilentMediaVideo'
import { ProjectHoverVideo } from './ProjectHoverVideo'
import './work-gallery.css'
import './work-case-study.css'

const source = 'components/work/WorkCaseStudy.tsx'
const galleryQuery = '(min-width: 768px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)'

function jumpTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = document.getElementById(id)
  if (!target) return
  event.preventDefault()
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76)
  window.history.replaceState(window.history.state, '', '#' + id)
  window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target', { detail: top }))
  window.scrollTo({ top, behavior: 'instant' })
  target.focus({ preventScroll: true })
}

function CaseParagraphs({ text }: { text: string }) {
  return <>{text.trim().split(/\n\s*\n/).map((paragraph, index) => (
    <p key={index}>{paragraph}</p>
  ))}</>
}


export function WorkCaseStudy({
  project, next, backHref = '/work', backLabel = 'Back to work', nextHref,
}: { project: WorkCase; next: WorkCase; backHref?: string; backLabel?: string; nextHref?: string }) {
  const root = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const hero = project.heroMedia
  const portfolio = project.portfolio
  const heroPoster = hero?.kind === 'image' ? hero.src : project.image
  const openingVideo = project.coverVideo
  const photos = project.frames.map((src, imageIndex) => ({ kind: 'photo' as const, src, imageIndex, details:portfolio?.media[src] }))
  const videos = (project.galleryVideos ?? [])
    .filter(src => src !== openingVideo)
    .map(src => ({ kind: 'video' as const, src, poster: undefined }))
  const mediaItems = [
    ...(openingVideo && (!portfolio || project.coverVideoFirstInGallery !== false) ? [{ kind: 'video' as const, src: openingVideo, poster: project.image }] : []),
    ...(openingVideo && photos[0]?.src === project.image ? photos.slice(1) : photos),
    ...videos,
  ]
  const chapters = [
    { label: 'Challenge', text: project.challenge },
    { label: 'Approach', text: project.approach },
    { label: 'Outcome', text: project.outcome },
  ].filter(chapter => chapter.text?.trim())
  const mediaCount = mediaItems.length
  const escapeHref = backHref
  const externalLinks = projectLinkFields.flatMap(field => {
    const href = project.externalLinks?.[field.key]
    return href && webLink(href, ...(field.domain ? [field.domain] : [])) ? [{ ...field, href }] : []
  })
  const readingImages = photos.filter(photo=>photo.details && photo.details.height>photo.details.width*2)
  const galleryItems = mediaItems.filter(item=>item.kind!=='photo'||!readingImages.some(image=>image.src===item.src))
  const galleryNotes = portfolio?.notes.flatMap((note,index)=>{
    const figure=galleryItems.findIndex(item=>item.src===note.after)
    return figure<0?[]:[{...note,index,figure}]
  }) ?? []
  const galleryCount = galleryItems.length

  useLayoutEffect(() => {
    // The browser can restore an inner section on a direct link.
    if (!location.hash) {
      window.dispatchEvent(new Event('neuvo:scroll-to-top'))
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [project.slug])

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add(galleryQuery, () => {
      const element = gallery.current
      const rail = track.current
      if (!element || !rail || galleryCount < 2) return
      const distance = () => Math.max(0, rail.scrollWidth - element.clientWidth)
      const slides = Array.from(rail.querySelectorAll<HTMLElement>('.case-study__figure'))
      const updateIndicator = (position: number) => {
        const x = position * distance()
        const index = slides.reduce((nearest, slide, i) => (
          Math.abs(slide.offsetLeft - slides[0].offsetLeft - x) < Math.abs(slides[nearest].offsetLeft - slides[0].offsetLeft - x)
            ? i : nearest
        ), 0)
        if (count.current) count.current.textContent = String(index + 1).padStart(2, '0')
        if (progress.current) progress.current.style.transform = 'scaleX(' + position + ')'
      }
      const tween = gsap.to(rail, {
        x: () => -distance(),
        ease: 'none',
        onUpdate() { updateIndicator(this.progress()) },
        scrollTrigger: {
          trigger: element, pin: true, start: 'top top',
          end: () => '+=' + Math.max(1, distance()), scrub: .7,
          invalidateOnRefresh: true, anticipatePin: 1,
        },
      })
      // A tab stop on a later video needs its frame aligned before interaction.
      const focus = (event: FocusEvent) => {
        const slide = event.target instanceof HTMLElement && event.target.closest<HTMLElement>('.case-study__figure')
        if (!slide || !tween.scrollTrigger) return
        const y = tween.scrollTrigger.start + Math.min(distance(), slide.offsetLeft - slides[0].offsetLeft)
        window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target', { detail: y }))
        window.scrollTo({ top: y, behavior: 'instant' })
        if (rail.parentElement) rail.parentElement.scrollLeft = 0
        ScrollTrigger.update()
        tween.scrollTrigger.getTween()?.progress(1)
      }
      rail.addEventListener('focusin', focus)
      return () => { rail.removeEventListener('focusin', focus); updateIndicator(0) }
    }, root)
    let active = true
    document.fonts.ready.then(() => { if (active) ScrollTrigger.refresh() })
    return () => { active = false; media.revert() }
  }, [project.slug, galleryCount])

  useLayoutEffect(() => {
    const content = root.current
    if (!content) return
    const observer = new ResizeObserver(() => ScrollTrigger.refresh())
    const story = content.querySelector('.case-study__story')
    const hero = content.querySelector('.case-study__hero')
    if (story) observer.observe(story)
    if (hero) observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <article ref={root} className="case-study" aria-labelledby="project-title">
      <header className="case-study__header">
        <SiteElement component={Link} cmsId="acf5a186abb9" cmsSource={source} href="/" aria-label="Neuvo Haus home">
          <SiteElement component={Image} cmsId="308a5f17fd13" cmsSource={source} src="/images/hero/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority />
        </SiteElement>
        <SiteElement component={Link} cmsId="28750f2a6b32" cmsSource={source} className="case-study__back" href={escapeHref}>
          <ArrowLeft size={16} aria-hidden="true" /><SiteText id="0e618821aab5" value={backLabel} source={source} />
        </SiteElement>
      </header>

      <section className="case-study__hero">
        <div className="case-study__intro">
          <h1 id="project-title">{project.title}</h1>
          {portfolio && <span className="case-study__folio">{portfolio.headline} · {portfolio.year}</span>}
          <p>{portfolio && project.cardNote ? project.cardNote : <SiteText id="01345bc68514" value={project.description} source={source} />}</p>
          <div className="case-study__actions">
            <a className="case-study__view" href="#project-story" onClick={event => jumpTo(event, 'project-story')}>
              <SiteText id="494a0aa79a79" value="View project " source={source} /><ArrowDown size={18} aria-hidden="true" />
            </a>
            {externalLinks.map(({key, button, href}) => (
              <a key={key} className="case-study__external" href={href} target="_blank" rel="noopener noreferrer">
                <SiteText id={`case-study-${key}-label`} value={button} source={source} /><ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="case-study__cover case-study__image" data-fit={hero?.fit ?? 'cover'} data-project-landing="true">
          <Image src={heroPoster} alt={project.title + ' project cover'} fill sizes="(max-width: 900px) 100vw, 61vw" priority unoptimized={heroPoster.startsWith('/api/studio/media/')} />
          {hero?.kind === 'video' && <SilentMediaVideo src={hero.src} />}
        </div>
      </section>

      <section id="project-story" className="case-study__story" aria-labelledby="project-story-heading" tabIndex={-1}>
        <header>
          <h2 id="project-story-heading">The project</h2>
          {mediaCount > 0 && <a className="case-study__text-link" href="#project-gallery" onClick={event => jumpTo(event, 'project-gallery')}>
            Explore the gallery <ArrowDown size={18} aria-hidden="true" />
          </a>}
        </header>
        <div className="case-study__reading">
          <div className="case-study__summary">
            <p><SiteText id="01345bc68514" value={project.description} source={source} /></p>
            {chapters.map(({ label, text }) => (
              <section className="case-study__chapter" key={label}>
                <h3>{label}</h3>
                <div><CaseParagraphs text={text!} /></div>
              </section>
            ))}
            {portfolio && portfolio.notes.some(note=>!note.after||!photos.some(photo=>photo.src===note.after)) && <section className="case-study__chapter">
              <h3>Case study notes</h3>
              {portfolio.notes.filter(note=>!note.after||!photos.some(photo=>photo.src===note.after)).map((note,index)=><CaseParagraphs key={index} text={note.text}/>)}
            </section>}
          </div>
          {(project.services.length > 0 || portfolio) && <aside className="case-study__services">
            {project.services.length > 0 && <><h3><SiteText id="d06b22c95960" value="Services" source={source} /></h3>
            <ul>{project.services.map((service, index) => (
              <li key={index}><SiteText id="d32d443018ce" value={service} source={source} /></li>
            ))}</ul></>}
            {portfolio && <div className="case-study__source-links">
              <h3>Project links</h3>
              <ul>{portfolio.links.map(link=><li key={link.url}><a href={link.url} target={link.url.startsWith('mailto:')?undefined:'_blank'} rel="noopener noreferrer">{link.label} <ArrowUpRight size={14} aria-hidden="true"/></a></li>)}
              {!portfolio.links.some(link=>link.url===portfolio.sourceUrl) && <li><a href={portfolio.sourceUrl} target="_blank" rel="noopener noreferrer">Original case study <ArrowUpRight size={14} aria-hidden="true"/></a></li>}</ul>
            </div>}
          </aside>}
        </div>
      </section>

      {mediaCount > 0 && <>
        <section ref={gallery} className="case-study__gallery" data-static={galleryCount < 2 || undefined} data-portfolio={!!portfolio || undefined} aria-labelledby="project-gallery-heading">
          <header id="project-gallery" className="case-study__gallery-header" tabIndex={-1}>
            <h2 id="project-gallery-heading">Project gallery</h2>
            {galleryCount > 1 && <span className="case-study__guide">Scroll to explore <ArrowRight size={17} aria-hidden="true" /></span>}
          </header>
          <div className="case-study__gallery-window">
            <div className="case-study__track" ref={track}>
              {galleryItems.map((item, index) => {
                const imageNote = galleryNotes.find(note=>note.figure===index)
                return (
                <figure className="case-study__figure" key={project.slug + '-' + index}>
                  <div className="case-study__image">
                    {item.kind === 'video' ? item.poster ? <>
                      <Image src={item.poster} alt={project.title + ' gallery poster'} fill sizes="(max-width: 767px) 90vw, 80vw" unoptimized={item.poster.startsWith('/api/studio/media/')} />
                      <ProjectHoverVideo src={item.src} label={project.title + ' gallery video'} />
                    </> : <video src={item.src} controls playsInline preload="metadata" aria-label={project.title + ' project video'} /> : (
                      <SiteElement cmsInstance={project.slug + '-' + item.imageIndex} component={Image} cmsId="0229e7c57cf2" cmsSource={source}
                        src={item.src} alt={item.details?.alt || project.title + ' project view ' + (index + 1)} fill sizes="(max-width: 767px) 90vw, 80vw" />
                    )}
                  </div>
                  <figcaption>
                    <span><SiteText id="f4199bd018e6" value="FIG. " source={source} /><SiteText id="3570034d60bc" value={String(index + 1).padStart(2, '0')} source={source} /></span>
                    {portfolio && item.kind==='photo' ? <span className="case-study__figure-links">
                      {imageNote && <a href={`#project-note-${imageNote.index+1}`}>Image notes</a>}
                      <a href={item.src} target="_blank" rel="noopener noreferrer">Full size <span className="sr-only">image {index+1}</span></a>
                    </span> : <span>{project.title}</span>}
                  </figcaption>
                </figure>
              )})}
            </div>
          </div>
          {galleryCount > 1 && <div className="case-study__progress" aria-hidden="true">
            <span><span ref={count}>01</span> / {String(galleryCount).padStart(2, '0')}</span>
            <i><span ref={progress} /></i>
          </div>}
        </section>
        {readingImages.map(({src,details})=> <figure className="case-study__artboard" key={src}>
          <Image src={src} alt={details?.alt || project.title + ' full presentation'} width={details!.width} height={details!.height} sizes="90vw"/>
          <figcaption>
            <a className="case-study__text-link" href={src} target="_blank" rel="noopener noreferrer">Open full-resolution artwork <ArrowUpRight size={16} aria-hidden="true"/></a>
            {portfolio?.notes.filter(note=>note.after===src).map((note,index)=><CaseParagraphs key={index} text={note.text}/>)}
          </figcaption>
        </figure>)}
        {galleryNotes.length>0 && <section className="case-study__folio-notes" aria-label="Gallery notes">
          {galleryNotes.map((note)=><section id={`project-note-${note.index+1}`} key={note.index}>
            <h3>Figure {String(note.figure+1).padStart(2,'0')}</h3><CaseParagraphs text={note.text}/>
          </section>)}
        </section>}
      </>}

      <SiteElement component={Link} cmsId="cd787aab12e5" cmsSource={source} href={nextHref || '/work/' + next.slug} className="case-study__next" data-project-expand="true">
        <div className="case-study__next-copy">
          <span><SiteText id="95d69647d58c" value="Next project" source={source} /></span>
          <h2>{next.title}</h2>
          <ArrowUpRight size={32} aria-hidden="true" />
        </div>
        <div className="case-study__image case-study__next-art">
          <SiteElement component={Image} cmsId="25125db06af5" cmsSource={source} src={next.image} alt="" fill sizes="(max-width: 767px) 90vw, 46vw" />
          {next.coverVideo && <ProjectHoverVideo src={next.coverVideo} />}
        </div>
      </SiteElement>
    </article>
  )
}
