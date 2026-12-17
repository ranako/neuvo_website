import 'server-only'
import type { Metadata } from 'next'
import { readPublicDocument } from '@/lib/studio/store'
import { absoluteUrl, pageSearch, studioDescription } from './seo-config'

export type SearchPage = {path:string; title:string; description:string; image?:string; imageAlt?:string}
export async function pageMetadata(page:SearchPage):Promise<Metadata> {
  const {document}=await readPublicDocument()
  const name=document.brand.name
  const description=(page.path==='/'&&document.brand.description?document.brand.description:page.description).replaceAll('Neuvo Haus',name)
  const title=page.path==='/'?`${name} | ${page.title}`:`${page.title} | ${name}`
  const url=absoluteUrl(page.path)
  const image=absoluteUrl(page.image||'/images/search/neuvo-social.png')
  return {
    title:{absolute:title},description,alternates:{canonical:url},
    openGraph:{type:'website',locale:'en_IN',siteName:name,title,description,url,
      images:[{url:image,...(!page.image?{width:1200,height:630}:{}),alt:page.imageAlt||`${name} creative studio`}]},
    twitter:{card:'summary_large_image',title,description,images:[{url:image,alt:page.imageAlt||`${name} creative studio`}]},
  }
}
export function knownPageMetadata(path:keyof typeof pageSearch){return pageMetadata({path,...pageSearch[path]})}
export const defaultDescription=studioDescription
