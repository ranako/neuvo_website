'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { projectLists } from '@/lib/studio/collections'
import { WorkCaseStudy } from './WorkCaseStudy'

export function ProjectDraftPreview({slug}:{slug:string}) {
 const {projects}=projectLists(useSiteCollections())
 const index=projects.findIndex(item=>item.slug===slug)
 const project=projects[index]
 if(!project?.title || !project.image) return <p className="case-study">Add a title and cover to preview this project.</p>
 const next=projects[(index+1)%projects.length]
 return <WorkCaseStudy key={project.slug} project={project} next={next} nextHref={'/work/studio-preview?studio-preview=1&previewProject='+encodeURIComponent(next.slug)} />
}
