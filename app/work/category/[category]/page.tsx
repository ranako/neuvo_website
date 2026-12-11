import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { WorkCategory } from '@/components/work/WorkCategory'

type Props={params:Promise<{category:string}>}
export function generateStaticParams(){return WORK_PROGRAMMES.map(item=>({category:item.id}))}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {category}=await params;const item=WORK_PROGRAMMES.find(item=>item.id===category);return {title:item?`${item.title} Projects / Work`:'Collection not found',description:item?.description}}
export default async function CategoryPage({params}:Props){
 const {category}=await params
 const item=WORK_PROGRAMMES.find(item=>item.id===category)
 if(!item)notFound()
 return <WorkCategory category={item}/>
}
