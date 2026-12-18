import { pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { WorkCaseStudy } from '@/components/work/WorkCaseStudy'
import { projectLists } from '@/lib/studio/collections'
import { readPublicDocument } from '@/lib/studio/store'
import { currentUser } from '@/lib/studio/auth'
import { ProjectDraftPreview } from '@/components/work/ProjectDraftPreview'
type Props={params:Promise<{slug:string}>;searchParams:Promise<{from?:string;collection?:string;previewProject?:string}>}
const projectLabel=(slug:string,title:string)=>`${title}${slug==='olan-25-editorial'?' Editorial Study':slug==='olan-25-motion'?' Motion Study':slug==='olan-25-print'?' Print Study':''} Project`
const projectDescription=(slug:string,title:string)=>`Explore ${projectLabel(slug,title)} in the Neuvo Haus work portfolio. View the project overview, service areas and visual presentation.`
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params,project=projectLists((await readPublicDocument()).document.collections).projects.find(p=>p.slug===slug)
 if(slug==="studio-preview")return {title:"Project draft preview",robots:{index:false,follow:false}}
 if(!project)return {}
 return pageMetadata({path:`/work/${slug}`,title:projectLabel(slug,project.title),description:projectDescription(slug,project.title),image:project.image,imageAlt:`${project.title} project presentation`})
}
export default async function ProjectPage({params,searchParams}:Props) {
 const {slug}=await params
 const {from,collection,previewProject}=await searchParams
 if(slug==="studio-preview"&&previewProject&&await currentUser())return <ProjectDraftPreview slug={previewProject}/>
 const {projects,programmes,home}=projectLists((await readPublicDocument()).document.collections)
 const project=projects.find(p=>p.slug===slug)
 if(!project){
  const renamed=projects.find(p=>p.id===slug)
  if(renamed){
   const query=new URLSearchParams()
   if(from)query.set('from',from)
   if(collection)query.set('collection',collection)
   permanentRedirect('/work/'+renamed.slug+(query.size?'?'+query:''))
  }
  notFound()
 }
 const category=programmes.find(item=>item.id===from&&(item.projects as readonly string[]).includes(slug))
 const fromHome=from==='home'
 const sequence=fromHome&&home.some(p=>p.slug===slug)?home:projects
 const index=sequence.findIndex(item=>item.slug===slug)
 const backHref=fromHome?'/#works':category&&collection==='1'?`/work/category/${category.id}#${slug}`:undefined
 const next=category&&collection==='1'?projects.find(p=>p.slug===category.projects[(category.projects.indexOf(slug)+1)%category.projects.length])!:sequence[(index+1)%sequence.length]
 const nextHref=fromHome?`/work/${next.slug}?from=home`:category&&collection==='1'?`/work/${next.slug}?from=${category.id}&collection=1`:undefined
 return <><PageStructuredData path={`/work/${slug}`} title={project.title} description={projectDescription(slug,project.title)} parents={[{path:'/work',name:'Work'}]}
 entity={{'@type':'CreativeWork',name:project.title,url:absoluteUrl(`/work/${slug}`),description:project.description,image:absoluteUrl(project.image),isPartOf:{'@id':absoluteUrl('/work#webpage')}}}/><WorkCaseStudy nextHref={nextHref} backHref={backHref} backLabel={fromHome?'Back to home':backHref?`Back to ${category!.short}`:'Back to work'} key={slug} project={project} next={next} backAnchor={category?`${category.id}-${slug}`:slug} /></>
}
