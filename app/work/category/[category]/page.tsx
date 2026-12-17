import { pageMetadata } from '@/lib/seo'
import { absoluteUrl } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { findWorkCase } from '@/lib/work-cases'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { WorkCategory } from '@/components/work/WorkCategory'

type Props={params:Promise<{category:string}>}
export function generateStaticParams(){return WORK_PROGRAMMES.map(item=>({category:item.id}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {category}=await params;const item=WORK_PROGRAMMES.find(item=>item.id===category);if(!item)notFound();return pageMetadata({path:`/work/category/${category}`,title:`${item.title} Projects`,description:`Explore ${item.title.toLowerCase()} projects from Neuvo Haus. ${item.description}`})}
export default async function CategoryPage({params}:Props){
 const {category}=await params
 const item=WORK_PROGRAMMES.find(item=>item.id===category)
 if(!item)notFound()
 return <><PageStructuredData path={`/work/category/${category}`} title={`${item.title} Projects`} description={item.description} type="CollectionPage" parents={[{path:'/work',name:'Work'}]}
 entity={{'@type':'ItemList',name:`${item.title} Projects`,itemListElement:item.projects.map((slug,index)=>({'@type':'ListItem',position:index+1,name:findWorkCase(slug)?.title,url:absoluteUrl(`/work/${slug}`)}))}}/><WorkCategory category={item}/></>
}
