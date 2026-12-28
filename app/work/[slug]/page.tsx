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
import { legacyWorkCases, type WorkCase } from '@/lib/work-cases'
import { WORK_NOTES } from '@/lib/work-presentation'
type Props={params:Promise<{slug:string}>;searchParams:Promise<{from?:string;collection?:string;previewProject?:string}>}
const projectLabel=(slug:string,title:string)=>`${title}${slug==='olan-25-editorial'?' Editorial Study':slug==='olan-25-motion'?' Motion Study':slug==='olan-25-print'?' Print Study':''} Project`
function projectDescription(project:WorkCase) {
 const legacy=legacyWorkCases.find(item=>item.slug===project.slug)
 const saved=project.description.replace(/\s+/g,' ').trim()
 const specific=saved===legacy?.description&&saved.includes('a focused brand and web experience')
  ?`${project.title}. ${WORK_NOTES[project.slug]??''}`.trim()
  :saved
 const summary=specific||WORK_NOTES[project.slug]||`Explore ${project.title} in the Neuvo Haus work portfolio.`
 if(summary.length<=160)return summary
 const snippet=summary.slice(0,157)
 const sentenceEnd=snippet.lastIndexOf('. ')
 const wordEnd=snippet.lastIndexOf(' ')
 return sentenceEnd>=75?snippet.slice(0,sentenceEnd+1):snippet.slice(0,wordEnd>0?wordEnd:snippet.length)+'…'
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params,project=projectLists((await readPublicDocument()).document.collections).projects.find(p=>p.slug===slug)
 if(slug==="studio-preview")return {title:"Project draft preview",robots:{index:false,follow:false}}
 if(!project)return {}
 return pageMetadata({path:`/work/${slug}`,title:projectLabel(slug,project.title),description:projectDescription(project),image:project.image,imageAlt:`${project.title} project presentation`})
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
 const featuredCategory=category?.projects.slice(0,2).includes(slug)?category:programmes.find(item=>item.projects.slice(0,2).includes(slug))
 const fromWorkArchive=from==='work'&&project.portfolio&&!featuredCategory
 const collectionCategory=!fromWorkArchive&&(category&&(collection==='1'||!category.projects.slice(0,2).includes(slug))?category:!featuredCategory?programmes.find(item=>item.projects.includes(slug)):undefined)
 const backHref=fromHome?'/#works':fromWorkArchive?`/work#case-study-${slug}`:collectionCategory?`/work/category/${collectionCategory.id}#${slug}`:featuredCategory?`/work#${category?featuredCategory.id+'-':''}${slug}`:'/work'
 const backLabel=fromHome?'Back to home':collectionCategory?`Back to ${collectionCategory.short}`:'Back to work'
 const next=category&&collection==='1'?projects.find(p=>p.slug===category.projects[(category.projects.indexOf(slug)+1)%category.projects.length])!:sequence[(index+1)%sequence.length]
 const nextHref=fromHome?`/work/${next.slug}?from=home`:category&&collection==='1'?`/work/${next.slug}?from=${category.id}&collection=1`:undefined
 return <><PageStructuredData path={`/work/${slug}`} title={project.title} description={projectDescription(project)} parents={[{path:'/work',name:'Work'}]}
 entity={{'@type':'CreativeWork',name:project.title,url:absoluteUrl(`/work/${slug}`),description:project.description,image:absoluteUrl(project.image),isPartOf:{'@id':absoluteUrl('/work#webpage')}}}/><WorkCaseStudy nextHref={nextHref} backHref={backHref} backLabel={backLabel} key={slug} project={project} next={next} /></>
}
