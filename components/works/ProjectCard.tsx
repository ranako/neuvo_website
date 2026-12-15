'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { forwardRef, useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from '@phosphor-icons/react'
import type { Project } from '@/lib/works'

export const ProjectCard = forwardRef<HTMLAnchorElement, { project: Project } & React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  function ProjectCard({ project, ...props }, ref) {
    const surface = useRef<HTMLDivElement>(null)
    const tilt = useRef<{ x: (value:number)=>void; y: (value:number)=>void } | null>(null)
    useEffect(()=>{
      if (!surface.current) return
      const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
      const element=surface.current
      const sync=()=>{
        gsap.killTweensOf(element)
        gsap.set(element,{rotationX:0,rotationY:0})
        tilt.current=media.matches ? {x:gsap.quickTo(element,'rotationX',{duration:.28,ease:'power3.out'}),y:gsap.quickTo(element,'rotationY',{duration:.28,ease:'power3.out'})} : null
      }
      sync();media.addEventListener('change',sync)
      return ()=>{media.removeEventListener('change',sync);gsap.killTweensOf(element);tilt.current=null}
    },[])
    return (
      <Link ref={ref} {...props} href={`/work/${project.slug}?from=home`} className="work-tile group" data-project-expand="true" onPointerMove={event=>{
        props.onPointerMove?.(event)
        if(event.pointerType!=='mouse' || !tilt.current)return
        const bounds=event.currentTarget.getBoundingClientRect()
        tilt.current.x((.5-(event.clientY-bounds.top)/bounds.height)*5)
        tilt.current.y(((event.clientX-bounds.left)/bounds.width-.5)*6)
      }} onPointerLeave={event=>{props.onPointerLeave?.(event);tilt.current?.x(0);tilt.current?.y(0)}} data-cursor-label="View project" aria-label={`Explore ${project.title}`}>
        <div className="work-glass" ref={surface}>
        <div className="work-art">
          <div className="work-art-drift">
            <SiteElement component={Image} cmsId="4f5a4ba76061" cmsSource="components/works/ProjectCard.tsx" src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width: 767px) 90vw, 65vw" className="object-cover" />
          </div>
        </div>
        <div className="work-caption">
          <div><h3><SiteText id="75fea6f51efe" value={project.title} source="components/works/ProjectCard.tsx"/></h3><p><SiteText id="35f861a8832e" value={project.subtitle.replace(' - ', ' / ').replace(' ,', ', ')} source="components/works/ProjectCard.tsx"/></p></div>
          <span className="work-open" aria-hidden="true"><ArrowUpRight size={24} weight="regular" /></span>
        </div>
        </div>
      </Link>
    )
  }
)
