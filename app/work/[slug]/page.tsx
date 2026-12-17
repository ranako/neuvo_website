import { pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WorkCaseStudy } from '@/components/work/WorkCaseStudy'
import { findWorkCase, WORK_CASES, HOME_WORK_CASES } from '@/lib/work-cases'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { PROJECTS } from '@/lib/works'
type Props={params:Promise<{slug:string}>;searchParams:Promise<{from?:string;collection?:string}>}
const projectLabel=(slug:string,title:string)=>`${title}${slug==='olan-25-editorial'?' Editorial Study':slug==='olan-25-motion'?' Motion Study':slug==='olan-25-print'?' Print Study':''} Project`
const projectDescription=(slug:string,title:string)=>`Explore ${projectLabel(slug,title)} in the Neuvo Haus work portfolio. View the project overview, service areas and visual presentation.`
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params,project=findWorkCase(slug)
 if(!project)notFound()
 return pageMetadata({path:`/work/${slug}`,title:projectLabel(slug,project.title),description:projectDescription(slug,project.title),image:project.image,imageAlt:`${project.title} project presentation`})
}
export default async function ProjectPage({params,searchParams}:Props) {
 const {slug}=await params,project=findWorkCase(slug)
 if(!project)notFound()
 const {from,collection}=await searchParams
 const category=WORK_PROGRAMMES.find(item=>item.id===from&&(item.projects as readonly string[]).includes(slug))
 const fromHome=from==='home'
 const sequence=fromHome?(HOME_WORK_CASES.some(item=>item.slug===slug)?HOME_WORK_CASES:PROJECTS.map(item=>findWorkCase(item.slug)!)):WORK_CASES
 const index=sequence.findIndex(item=>item.slug===slug)
 const backHref=fromHome?'/#works':category&&collection==='1'?`/work/category/${category.id}#${slug}`:undefined
 const next=category&&collection==='1'?findWorkCase(category.projects[((category.projects as readonly string[]).indexOf(slug)+1)%category.projects.length])!:sequence[(index+1)%sequence.length]
 const nextHref=fromHome?`/work/${next.slug}?from=home`:category&&collection==='1'?`/work/${next.slug}?from=${category.id}&collection=1`:undefined
 return <><PageStructuredData path={`/work/${slug}`} title={project.title} description={projectDescription(slug,project.title)} parents={[{path:'/work',name:'Work'}]}
 entity={{'@type':'CreativeWork',name:project.title,url:absoluteUrl(`/work/${slug}`),description:project.description,image:absoluteUrl(project.image),isPartOf:{'@id':absoluteUrl('/work#webpage')}}}/><WorkCaseStudy nextHref={nextHref} backHref={backHref} backLabel={fromHome?'Back to home':backHref?`Back to ${category!.short}`:'Back to work'} key={slug} project={project} next={next} backAnchor={category?`${category.id}-${slug}`:slug} /></>
}
