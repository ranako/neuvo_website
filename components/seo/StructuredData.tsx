import { readPublicDocument } from '@/lib/studio/store'
import { socialProfile, studioEmail, studioSocials } from '@/lib/studio/site-links'
import { absoluteUrl, studioDescription } from '@/lib/seo-config'
import type { StudioDocument } from '@/lib/studio/schema'

type Entity=Record<string,unknown>
export function StructuredData({id,data}:{id:string;data:Entity}){
  // Studio content is untrusted text; never allow a closing script tag.
  return <script id={id} type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>
}
export function SiteStructuredData({document}:{document:StudioDocument}){
  const name=document.brand.name
  return <StructuredData id="site-structured-data" data={{'@context':'https://schema.org','@graph':[
    {'@type':'Organization','@id':absoluteUrl('/#organization'),name,url:absoluteUrl('/'),
      description:document.brand.description||studioDescription,logo:document.brand.logo?absoluteUrl(document.brand.logo):{'@type':'ImageObject',url:absoluteUrl('/icons/neuvo-icon.png'),width:192,height:192},
      email:studioEmail(document.links),sameAs:studioSocials.map(profile=>socialProfile(document.links,profile)).filter(Boolean)},
    {'@type':'WebSite','@id':absoluteUrl('/#website'),name,url:absoluteUrl('/'),inLanguage:'en',publisher:{'@id':absoluteUrl('/#organization')}}
  ]}}/>
}
export async function PageStructuredData({path,title,description,type='WebPage',parents=[],entity}:{
  path:string;title:string;description:string;type?:'WebPage'|'AboutPage'|'ContactPage'|'CollectionPage';
  parents?:{path:string;name:string}[];entity?:Entity
}){
  const {document}=await readPublicDocument(),name=document.brand.name,url=absoluteUrl(path)
  const crumbs=[{path:'/',name},...parents,...(path==='/'?[]:[{path,name:title}])]
  return <StructuredData id="page-structured-data" data={{'@context':'https://schema.org','@graph':[
    {'@type':type,'@id':`${url}#webpage`,url,name:title,description:description.replaceAll('Neuvo Haus',name),inLanguage:'en',
      isPartOf:{'@id':absoluteUrl('/#website')},about:entity?{'@id':`${url}#subject`}:{'@id':absoluteUrl('/#organization')},
      ...(path!=='/'?{breadcrumb:{'@id':`${url}#breadcrumb`}}:{})},
    ...(path==='/'?[]:[{'@type':'BreadcrumbList','@id':`${url}#breadcrumb`,itemListElement:crumbs.map((crumb,index)=>({'@type':'ListItem',position:index+1,name:crumb.name,item:absoluteUrl(crumb.path)}))}]),
    ...(entity?[{'@id':`${url}#subject`,...entity}]:[])
  ]}}/>
}
