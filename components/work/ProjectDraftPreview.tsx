'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { projectLists } from '@/lib/studio/collections'
import { WorkCaseStudy } from './WorkCaseStudy'

export function ProjectDraftPreview({slug}:{slug:string}) {
 const project=projectLists(useSiteCollections()).projects.find(item=>item.slug===slug)
 if(!project?.title || !project.image) return <p className="case-study">Add a title and cover to preview this project.</p>
 return <WorkCaseStudy key={JSON.stringify(project)} project={project} next={project}/>
}
