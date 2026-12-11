import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WorkCaseStudy } from '@/components/work/WorkCaseStudy'
import { findWorkCase, WORK_CASES } from '@/lib/work-cases'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
type Props={params:Promise<{slug:string}>;searchParams:Promise<{from?:string;collection?:string}>}
export async function generateMetadata({params}:Props):Promise<Metadata> { const {slug}=await params;const project=findWorkCase(slug);return {title:project?`${project.title} / Work`:'Project not found'} }
export default async function ProjectPage({params,searchParams}:Props) {
 const {slug}=await params,project=findWorkCase(slug)
 if(!project)notFound()
 const index=WORK_CASES.findIndex(item=>item.slug===slug)
 const {from,collection}=await searchParams
 const category=WORK_PROGRAMMES.find(item=>item.id===from&&(item.projects as readonly string[]).includes(slug))
 const backHref=category&&collection==='1'?`/work/category/${category.id}#${slug}`:undefined
 const next=category&&collection==='1'?findWorkCase(category.projects[((category.projects as readonly string[]).indexOf(slug)+1)%category.projects.length])!:WORK_CASES[(index+1)%WORK_CASES.length]
 const nextHref=category&&collection==='1'?`/work/${next.slug}?from=${category.id}&collection=1`:undefined
 return <WorkCaseStudy nextHref={nextHref} backHref={backHref} backLabel={backHref?`Back to ${category!.short}`:'Back to work'} key={slug} project={project} next={next} backAnchor={category?`${category.id}-${slug}`:slug} />
}
