'use client'
import { useEffect,useMemo,useRef,useState } from 'react'
import { ArrowLeft,ArrowUpRight,ChevronRight,FileText,ImageIcon,Link2,MousePointer2,Search,Undo2,Video,Layers,X } from 'lucide-react'
import catalogue from '@/lib/studio/catalogue.json'
import { siteRoutes,type StudioDocument } from '@/lib/studio/schema'
import { isLockedMemberPhotoField } from '@/lib/studio/locked-member-portrait'
import { fieldLabel,fieldSection,pageFamily,pageLabel,type ContentField } from '@/lib/studio/content-navigation'
import { SERVICE_PREVIEW_SECTION, servicePreviewField, servicePreviewFields, servicePreviewProgrammes } from '@/lib/studio/service-previews'
import './pages-content.css'

export function isProjectField(field:ContentField){
 return /^\/work\/(?!category(?:\/|$))/.test(field.route)||/WorkCaseStudy/.test(field.source)||/^(home-project-(?:title|note|category)|276466fe4ce6|bc469839640d|14052e3f7569|1784fc68486f|aacac544bef9)(:|$)/.test(field.id)
}
export function fieldOwner(field:ContentField){
 if(isProjectField(field))return 'projects'
 if(/StoryLineup/.test(field.source))return 'members'
 if(/StoryTeam|FounderPortraits/.test(field.source))return 'legacy-members'
 if(/ClientReviews|why-us\/Reviews/.test(field.source)&&/^(review-quote-|094670fb65a4|f6803239fc20|3daa54f35a68|7bece22c12cf|3723421a3a6b|005717499f4c|4ac401a27c57|a00c9b7b76e7)/.test(field.id))return 'testimonials'
 if(/^(992ce6e2a92a|e38a65e7b4e6|a8eb9327faeb|4c305c90aa18|241e3968fef3|34f673d88ab2|c9bb4037f142|90515e0c39ab):/.test(field.id))return 'faqs'
 return 'pages'
}
type Props={owner?:string;onProjects:()=>void;document:StudioDocument;fields:Record<string,ContentField>;media:{id:string;mime:string}[];route:string;selected:string;ready:boolean;selecting:boolean;onRoute:(route:string)=>void;onSelect:(id:string)=>void;onSelecting:(value:boolean)=>void;onChange:(field:ContentField,value:string)=>void;onReset:(field:ContentField)=>void;onReplace:(id:string)=>void;onLocate:(id:string)=>void}
type Kind=ContentField['kind']
const kinds:{id:Kind;label:string;Icon:typeof ImageIcon}[]=[{id:'asset',label:'Images & video',Icon:ImageIcon},{id:'text',label:'Text',Icon:FileText},{id:'link',label:'Links',Icon:Link2}]
const movedToSiteLinks=/^(?:bb83df2b89b6:href|cd9a34e13d9e:href|d1b083fc23a1:href|31e804f24017:.*:href|3fc8539de619:href|ab26a2124e07:href|3cdc39e38357:href|contact-social-x-url|studio-booking-calendar|f922931878dd:|4f5f6b8fa694:|433bc7370036:)/
const isVideo=(url:string)=>/\.(mp4|webm)(?:[?#]|$)/i.test(url)
function Thumb({url,label,mime,compact=false,video=false}:{url:string;label:string;mime?:string;compact?:boolean;video?:boolean}){
 const [failed,setFailed]=useState(false)
 useEffect(()=>setFailed(false),[url,mime])
 if(!url||failed||/\.glb(?:[?#]|$)/i.test(url))return <div className="content-media-fallback">{video?<Video size={28}/>:<ImageIcon size={compact?18:28}/>}<span>{compact?'':failed?'Preview unavailable':video?'No video selected':'Media'}</span></div>
 if(video||mime?.startsWith('video/')||isVideo(url))return compact?<div className="content-media-fallback"><Video size={20}/></div>:<video src={url} controls muted playsInline preload="metadata" aria-label={label} onError={()=>setFailed(true)}/>
 // Source artwork and private Studio assets both use the existing media URL flow.
 // eslint-disable-next-line @next/next/no-img-element
 return <img src={url} alt={compact?'':label} loading="lazy" onError={()=>setFailed(true)}/>
}
export function PagesContentEditor(props:Props){
 const {document:content,fields,media,route,selected,ready,selecting,onRoute,onSelect,onSelecting,onChange,onReset,onReplace,onLocate}=props
 const [kind,setKind]=useState<Kind|'all'>('all'),[query,setQuery]=useState(''),[group,setGroup]=useState('')
 const [service,setService]=useState(servicePreviewProgrammes[0].id)
 const previousRoute=useRef(route)
 const heading=useRef<HTMLHeadingElement>(null),rows=useRef(new Map<string,HTMLButtonElement>()),focusRequest=useRef<{kind:'heading'|'row';name:string}|null>(null)
 const mimeFor=(url:string)=>{const id=url.split(/[?#]/)[0].split('/api/studio/media/')[1];return id?media.find(item=>item.id===id)?.mime:undefined}
 const scrollBehavior=()=>'matchMedia' in window&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto' as const:'smooth' as const
 const value=(field:ContentField)=>field.kind==='text'?(content.text[field.id]?.value??field.original):(field.kind==='asset'?content.assets[field.id]:content.links[field.id])??field.original
 const changed=(field:ContentField)=>value(field)!==field.original
 const allFields=useMemo(()=>{
  const items:Record<string,ContentField>={}
  for(const field of catalogue as ContentField[])items[field.id]=field
  Object.assign(items,fields)
  for(const field of servicePreviewFields)items[field.id]=field
  for(const [id,entry]of Object.entries(content.text))if(!items[id])items[id]={id,kind:'text',value:entry.value,original:entry.original,source:entry.source,route:entry.route||''}
  return Object.values(items).filter(field=>!isLockedMemberPhotoField(field.id)&&!field.id.startsWith('work-selected-heading:')&&!field.id.startsWith('8b96462e7444:')&&!movedToSiteLinks.test(field.id)).filter(field=>props.owner?fieldOwner(field)===props.owner&&(field.route===route.split('?')[0]||(route.startsWith('/work/studio-preview?')&&field.route===('/work/'+new URLSearchParams(route.split('?')[1]).get('previewProject')))||!field.route||route==='/work'):fieldOwner(field)==='pages'&&(field.route===route||!field.route))
 },[fields,route,content.text,props.owner])
 const groups=useMemo(()=>{
  const result=new Map<string,{name:string;fields:ContentField[];order:number}>()
  for(const field of allFields){const name=fieldSection(field);if(!result.has(name))result.set(name,{name,fields:[],order:field.sectionOrder??(name==='Introduction'?0:name==='Navigation'?900:name==='Footer'?950:100)});result.get(name)!.fields.push(field)}
  return [...result.values()].sort((a,b)=>a.order-b.order)
 },[allFields])
 useEffect(()=>{if(previousRoute.current!==route){previousRoute.current=route;setGroup('');setQuery('');onSelect('')}},[route,onSelect])
 useEffect(()=>{
  if(!selected)return
  const field=allFields.find(field=>field.id===selected)
  if(!field)return
  setKind(field.kind);setGroup(fieldSection(field));setQuery('')
  const preview=servicePreviewField(field.id)
  if(preview)setService(preview.serviceId)
 },[selected,allFields])
 useEffect(()=>{if(!selected)return;const frame=requestAnimationFrame(()=>{const item=window.document.getElementById('field-'+selected);const control=kind==='asset'?item?.querySelector<HTMLButtonElement>('.content-media-actions button'):window.document.getElementById('input-'+selected);control?.focus({preventScroll:true});item?.scrollIntoView({behavior:scrollBehavior(),block:'nearest'})});return()=>cancelAnimationFrame(frame)},[selected,group,kind])
 useEffect(()=>{const request=focusRequest.current;if(!request)return;focusRequest.current=null;const target=request.kind==='heading'?heading.current:rows.current.get(request.name);target?.focus({preventScroll:true});target?.scrollIntoView({behavior:scrollBehavior(),block:'nearest'})},[group])
 const matches=(field:ContentField)=>(kind==='all'||field.kind===kind)&&(!query||`${fieldLabel(field)} ${value(field)} ${fieldSection(field)}`.toLowerCase().includes(query.toLowerCase()))
 const shown=groups.filter(section=>section.fields.some(matches))
 const current=groups.find(section=>section.name===group)
 const servicePreviews=current?.name===SERVICE_PREVIEW_SECTION
 const listing=current?current.fields.filter(field=>matches(field)&&(!servicePreviews||servicePreviewField(field.id)?.serviceId===service)):[]
 const count=allFields.filter(field=>kind==='all'||field.kind===kind).length
 const chooseGroup=(name:string)=>{
  if(name===SERVICE_PREVIEW_SECTION&&query){
   const match=servicePreviewFields.find(matches)
   if(match)setService(match.serviceId)
   setQuery('')
  }
  focusRequest.current={kind:'heading',name};setGroup(name);onSelect('')
 }
 const back=()=>{focusRequest.current={kind:'row',name:group};setGroup('');onSelect('')}
 const routes=['Main pages','Programmes','Project collections']
 return <div className="content-workbench">
  {!props.owner&&<>
   <div className="content-page-heading"><h1>Page content</h1><p>Choose a page, then open the section you want to edit.</p></div>
   <nav className="page-editor-directory" aria-label="Website pages">{routes.map(family=><details key={family} open={family===pageFamily(route)}>
    <summary>{family}</summary><div>{siteRoutes.filter(path=>pageFamily(path)===family).map(path=><button type="button" key={path} aria-current={route===path?'page':undefined} onClick={()=>onRoute(path)}>{pageLabel(path)}</button>)}</div>
   </details>)}</nav>
   <button type="button" className="page-editor-project-link" onClick={props.onProjects}>Manage projects <ArrowUpRight size={16}/></button>
  </>}
  <div className="content-kind" role="group" aria-label="Content type"><button type="button" aria-pressed={kind==='all'} onClick={()=>{setKind('all');onSelect('')}}>All</button>{kinds.map(({id,label,Icon})=><button key={id} type="button" aria-pressed={kind===id} onClick={()=>{setKind(id);onSelect('')}}><Icon size={16}/>{label}</button>)}</div>
  <div className="content-find"><Search size={17}/><input type="search" aria-label="Find content" placeholder="Find a section or item…" value={query} onChange={event=>{setQuery(event.target.value);if(event.target.value)setGroup('')}}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={15}/></button>}</div>
  {!props.owner&&<button className={'content-pick'+(selecting?' is-active':'')} aria-pressed={selecting} onClick={()=>{onSelecting(!selecting);if(!selecting&&window.innerWidth<=800)window.document.querySelector('.studio-preview')?.scrollIntoView({behavior:scrollBehavior(),block:'start'})}}><MousePointer2 size={16}/><span>{selecting?'Click an item in the preview':'Choose directly in preview'}</span><ArrowUpRight size={15}/></button>}
  {current?<div className="content-section-heading"><button onClick={back}><ArrowLeft size={15}/> All sections</button><div><h2 ref={heading} tabIndex={-1}>{current.name}</h2><span>{listing.length} {kind==='asset'?'media items':kind==='text'?'text fields':kind==='all'?'fields':'links'}</span></div></div>:<div className="content-list-heading"><h2>{query?'Search results':'Sections'}</h2><span>{shown.length} {shown.length===1?'section':'sections'}</span></div>}
  {servicePreviews&&<label>Programme<select value={service} onChange={event=>{setService(event.target.value);setQuery('');onSelect('')}}>{servicePreviewProgrammes.map(node=><option key={node.id} value={node.id}>{node.label}</option>)}</select></label>}
  {!current&&<div className="content-sections">{shown.map(section=>{
   const media=section.fields.find(field=>field.kind==='asset'),matching=section.fields.filter(matches),edits=section.fields.filter(changed).length
   return <button className="content-section-row" key={section.name} ref={element=>{if(element)rows.current.set(section.name,element);else rows.current.delete(section.name)}} onClick={()=>chooseGroup(section.name)}><span className="content-section-thumb">{media?<Thumb compact url={value(media)} mime={mimeFor(value(media))} label={fieldLabel(media)}/>:<Layers size={19}/>}</span><span className="content-section-name"><strong>{section.name}</strong><small>{matching.length} {kind==='asset'?(matching.length===1?'media item':'media items'):kind==='text'?'text fields':'links'}{edits>0&&<> · {edits} edited</>}</small></span><ChevronRight size={17}/></button>
  })}</div>}
  {current&&<div className="content-section-fields">{listing.map(field=>{
   const edited=changed(field),label=fieldLabel(field),url=value(field),preview=servicePreviewField(field.id),video=preview?.mediaType==='video'
   return <article id={'field-'+field.id} className={'studio-field content-field'+(selected===field.id?' is-selected':'')+(field.kind==='asset'?' content-field--media':'')} key={field.id}>
    <div className="content-field-heading"><label htmlFor={'input-'+field.id}>{label}</label><span>{edited&&<small className="content-edited">Edited</small>}<button title="Restore original" aria-label={'Restore original '+label} disabled={!edited} onClick={()=>onReset(field)}><Undo2 size={15}/></button></span></div>
    {field.kind==='asset'?<>
      {preview&&<p className="content-field-hint">{preview.hint}</p>}
      <div className={'content-media-preview'+(preview?' content-media-preview--service':'')}><Thumb url={url} mime={mimeFor(url)} label={label} video={video}/></div>
      <div className="content-media-actions">
        <button className="studio-primary" onClick={()=>onReplace(field.id)}>{video?<Video size={16}/>:<ImageIcon size={16}/>} {video?(url?'Replace video':'Choose video'):preview?'Choose image':'Replace media'}</button>
        <button title="Show in preview" aria-label={'Show '+label+' in preview'} onClick={()=>onLocate(field.id)}><ArrowUpRight size={17}/></button>
      </div>
      <details className="content-address"><summary>Media address</summary><input id={'input-'+field.id} aria-label={label+' address'} value={url} onChange={event=>onChange(field,event.target.value)}/></details>
    </>:field.kind==='text'?<textarea id={'input-'+field.id} rows={Math.min(7,Math.max(2,Math.ceil(url.length/60)))} value={url} onChange={event=>onChange(field,event.target.value)}/>:<><input id={'input-'+field.id} value={url} onChange={event=>onChange(field,event.target.value)}/><p className="content-field-hint">Use a page path, website address, email or phone link.</p></>}
   </article>
  })}</div>}
  {((current&&!listing.length)||(!current&&!shown.length))&&<div className="content-no-results">{ready?<><Search size={24}/><h3>{query?'No matching content':count?'Choose another section':'No '+(kind==='asset'?'media':kind==='text'?'text':'links')+' found yet'}</h3><p>{query?'Try a different word or content type.':'Open another page or try All content types.'}</p>{query&&<button onClick={()=>setQuery('')}>Clear search</button>}</>:<><div className="content-skeleton"/><div className="content-skeleton"/><p role="status">Loading sections from the preview…</p></>}</div>}
 </div>
}
