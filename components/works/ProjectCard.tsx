'use client'

import { forwardRef } from 'react'
import Image from 'next/image'
import { ArrowUpRight } from '@phosphor-icons/react'
import type { Project } from '@/lib/works'

export const ProjectCard = forwardRef<HTMLButtonElement, { project: Project } & React.ButtonHTMLAttributes<HTMLButtonElement>>(
  function ProjectCard({ project, ...props }, ref) {
    return (
      <button ref={ref} {...props} type="button" className="work-tile group" data-cursor-label="View project" aria-label={`Explore ${project.title}`}>
        <div className="work-glass">
        <div className="work-art">
          <div className="work-art-drift">
            <Image src={project.image} alt={`${project.title} project artwork`} fill sizes="(max-width: 767px) 90vw, 65vw" className="object-cover" />
          </div>
        </div>
        <div className="work-caption">
          <div><h3>{project.title}</h3><p>{project.subtitle.replace(' - ', ' / ').replace(' ,', ', ')}</p></div>
          <span className="work-open" aria-hidden="true"><ArrowUpRight size={24} weight="regular" /></span>
        </div>
        </div>
      </button>
    )
  }
)
