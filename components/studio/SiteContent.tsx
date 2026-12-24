'use client'
import React,{createContext,useContext,useEffect,useLayoutEffect,useMemo,useState,useCallback,useRef,type ElementType,type ReactNode} from 'react'
import { usePathname } from 'next/navigation'
import { contentKey,defaultDocument,type StudioDocument } from '@/lib/studio/schema'
import { editableMembers } from '@/lib/studio/collection-import'
import { WordRevealContext,WordRevealText } from '@/components/animations/WordRevealText'
import { fontFaceCss } from '@/lib/studio/fonts'
import { createPaintColors } from '@/lib/studio/paint-colors'
import { createColorPreview } from '@/lib/studio/color-preview'
import { sourceSection,type ContentField } from '@/lib/studio/content-navigation'
import { socialProfile, studioEmail, studioSocials } from '@/lib/studio/site-links'

type Field=ContentField
function describeField(field:Field):Field{
 const node=window.document.querySelector<HTMLElement>(`[data-studio-id="${CSS.escape(field.id)}"]`)
 const section=node?.closest<HTMLElement>('section,footer,nav,header')
 const names:Record<string,string>={hero:'Introduction',works:'Selected work',system:'Services','client-reviews':'Testimonials',footer:'Footer','story-intro':'Introduction','founder-introduction':'How the studio began','story-team':'Our lineup','story-bring':'What we bring','story-faq':'Questions & answers',socials:'Social links','v2-site-menu':'Navigation'}
 const fallback=sourceSection(field.source)
 const heading=section?.querySelector('h1,h2')?.textContent?.replace(/\s+/g,' ').trim().slice(0,64)
 const sectionLabel=section?.id&&names[section.id]||(/Navigation|Footer|Loading intro|Pointer interactions|Social links/.test(fallback)?fallback:heading||fallback)
 const sectionOrder=fallback==='Navigation'?900:fallback==='Footer'?950:fallback==='Loading intro'?980:fallback==='Pointer interactions'?990:fallback==='Introduction'?0:section?Math.max(1,Array.from(window.document.querySelectorAll('section,footer,nav,header')).indexOf(section))*10:100
 return {...field,sectionLabel,sectionOrder}
}
type Context={document:StudioDocument;preview:boolean;previewDraftReady:boolean;register:(field:Field)=>void}
const SiteContext=createContext<Context>({document:defaultDocument,preview:false,previewDraftReady:false,register:()=>{}})
export function useSiteCollections(){return useContext(SiteContext).document.collections}
export function useSiteMembers(){
 const {document,previewDraftReady}=useContext(SiteContext)
 const members=useMemo(()=>editableMembers(document),[document])
 return {members,previewDraftReady}
}
export function useSiteIdentity(){return useContext(SiteContext).document.brand}
export function useSiteScene(){return useContext(SiteContext).document.scene}
export function useStudioPrices(){return useContext(SiteContext).document.prices}
export function useStudioEmail(){return studioEmail(useContext(SiteContext).document.links)}
export function useStudioSocialLinks(){
 const {document}=useContext(SiteContext)
 return studioSocials.map(platform=>({...platform,href:socialProfile(document.links,platform)}))
}
export function SiteContentProvider({initial,children}:{initial:StudioDocument;children:ReactNode}){
 const [document,setDocument]=useState(initial);const [previewDraftReady,setPreviewDraftReady]=useState(false);const [preview,setPreview]=useState(false);const [selecting,setSelecting]=useState(false);const [colorPicking,setColorPicking]=useState(false);const colorTools=useRef<ReturnType<typeof createColorPreview>|null>(null)
 const paints=useRef<ReturnType<typeof createPaintColors>|null>(null)
 const pathname=usePathname();const fields=useRef(new Map<string,Field>());const timer=useRef<ReturnType<typeof setTimeout>>()
 const register=useCallback((field:Field)=>{fields.current.set(field.id,describeField(field));clearTimeout(timer.current);timer.current=setTimeout(()=>{if(window.parent!==window)window.parent.postMessage({type:'studio-fields',fields:[...fields.current.values()],route:location.pathname},location.origin)},150)},[])
 useEffect(()=>{if(!new URLSearchParams(location.search).has('studio-preview'))setDocument(initial)},[initial])
 useEffect(()=>{
  const active=new URLSearchParams(location.search).has('studio-preview')&&window.parent!==window
  setPreview(active)
  if(!active)return
  const colorPreview=createColorPreview(target=>paints.current?.candidates(target)||[]);colorTools.current=colorPreview
  const receive=(event:MessageEvent)=>{if(event.origin!==location.origin||event.source!==window.parent)return;if(event.data?.type==='studio-draft'){setPreviewDraftReady(true);setDocument(event.data.document);setSelecting(Boolean(event.data.selecting));setColorPicking(Boolean(event.data.colorPicking))}
   if(event.data?.type==='studio-paint-focus'&&typeof event.data.selector==='string'){try{window.document.querySelector(event.data.selector)?.scrollIntoView({block:'center',behavior:'instant'})}catch{}}
   if(event.data?.type==='studio-color-focus')colorPreview.show(event.data.token)
   if(event.data?.type==='studio-focus'&&typeof event.data.id==='string'){
    const candidates=Array.from(window.document.querySelectorAll<HTMLElement>(`[data-studio-id="${CSS.escape(event.data.id)}"]`))
    const target=candidates.find(element=>Array.from(element.getClientRects()).some(rect=>rect.width>0&&rect.height>0))
    if(target){target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});target.animate([{outline:'2px solid #777166',outlineOffset:'4px'},{outline:'2px solid transparent',outlineOffset:'7px'}],{duration:900,easing:'ease-out'})}
    window.parent.postMessage({type:'studio-focus-result',visible:Boolean(target)},location.origin)
   }
  }
  window.addEventListener('message',receive);window.parent.postMessage({type:'studio-ready',route:location.pathname},location.origin)
  return()=>{colorPreview.dispose();colorTools.current=null;window.removeEventListener('message',receive);clearTimeout(timer.current)}
 },[])
 useEffect(()=>{
  if(!preview)return
  const click=(event:MouseEvent)=>{
   const target=event.target as Element
   if(colorPicking){event.preventDefault();event.stopPropagation();paints.current?.refresh();const matches=colorTools.current?.pick(target,event.clientX,event.clientY)||[];window.parent.postMessage({type:'studio-color-select',matches,roles:paints.current?.candidates(target)||[]},location.origin);return}
   if(selecting){
    let element=target.closest<HTMLElement>('[data-studio-id]')
    if(!element){for(const candidate of Array.from(target.querySelectorAll<HTMLElement>('[data-studio-kind="text"]'))){const range=window.document.createRange();range.selectNodeContents(candidate);if(Array.from(range.getClientRects()).some(rect=>event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom)){element=candidate;break}}}
    if(element){event.preventDefault();event.stopPropagation();window.parent.postMessage({type:'studio-select',id:element.dataset.studioId,kind:element.dataset.studioKind},location.origin);return}
   }
   const anchor=target.closest<HTMLAnchorElement>('a[href]')
   if(anchor){const url=new URL(anchor.href);if(url.origin!==location.origin){event.preventDefault();return}url.searchParams.set('studio-preview','1');if(url.pathname!==location.pathname){event.preventDefault();const project=/^\/work\/(?!category\/|studio-preview$)([^/]+)$/.exec(url.pathname);if(project){location.assign('/work/studio-preview?studio-preview=1&previewProject='+encodeURIComponent(project[1]))}else location.assign(url.href)}}
  }
  window.addEventListener('click',click,true);return()=>window.removeEventListener('click',click,true)
 },[preview,selecting,colorPicking])
 useEffect(()=>{
  const send=()=>window.document.querySelectorAll<HTMLIFrameElement>('iframe[src*="hero-scene"]').forEach(frame=>frame.contentWindow?.postMessage({type:'studio-scene',scene:{...document.scene,paper:document.brand.colors['--neuvo-paper']||''}},location.origin))
  send();const ready=(event:MessageEvent)=>{if(event.origin!==location.origin)return;if(event.data?.type==='neuvo-scene-ready')send();if(event.data?.type==='studio-scene-error'&&preview)window.parent.postMessage(event.data,location.origin)};window.addEventListener('message',ready);return()=>window.removeEventListener('message',ready)
 },[document.scene,document.brand.colors,pathname,preview])
 const paintEnabled=preview||Object.keys(document.brand.colors).some(key=>key.startsWith('--studio-paint-'))
 useLayoutEffect(()=>{
  if(!paintEnabled||(preview&&!previewDraftReady))return
  const manager=paints.current||(paints.current=createPaintColors())
  let timer:ReturnType<typeof setTimeout>
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{manager.refresh();if(preview)window.parent.postMessage({type:'studio-paint-roles',roles:manager.candidates(),route:location.pathname},location.origin)},100)}
  manager.refresh();refresh()
  const observer=new MutationObserver(entries=>{if(entries.some(entry=>!(entry.target instanceof Element&&entry.target.closest('[data-studio-brand]'))&&![...Array.from(entry.addedNodes),...Array.from(entry.removedNodes)].every(node=>node instanceof Element&&node.hasAttribute('data-studio-brand'))))refresh()});observer.observe(window.document.head,{childList:true,subtree:true})
  window.document.addEventListener('load',refresh,true)
  return()=>{clearTimeout(timer);observer.disconnect();window.document.removeEventListener('load',refresh,true)}
 },[preview,pathname,paintEnabled,previewDraftReady])
 const css=useMemo(()=>{
  const font=(value:string)=>({'Archivo, sans-serif':'var(--font-grotesk)','Inter Tight, sans-serif':'var(--font-hero-v2)','Kodchasan, sans-serif':'var(--font-display)'}[value]||value)
  let value='';for(const [key,color]of Object.entries(document.brand.colors))value+=`${key}:${color}!important;`
  if(document.brand.colors['--studio-on-dark']&&!document.brand.colors['--studio-gallery-text'])value+='--studio-gallery-text:var(--studio-on-dark)!important;'
  if(document.brand.colors['--studio-on-dark']&&!document.brand.colors['--studio-nav-text'])value+='--studio-nav-text:var(--studio-on-dark)!important;'
  if(document.brand.colors['--studio-nav']&&!document.brand.colors['--studio-footer'])value+='--studio-footer:var(--studio-nav)!important;'
  let result=fontFaceCss(document.brand.fonts)+(value?`:root,body.neuvo-studio{${value}}`:'')
  if(document.brand.headingFont)result+=`body:not(:has(.studio-app)) :is(h1,h2,h3,h4){font-family:${font(document.brand.headingFont)}!important}`
  if(document.brand.bodyFont)result+=`body:not(:has(.studio-app)),body:not(:has(.studio-app)) :is(p,a,button,input,textarea,select,label,li,small){font-family:${font(document.brand.bodyFont)}!important}`
  if(document.brand.colors['--studio-gallery'])result+=`.works-exhibit,.category-intro,.exhibit-nav{background:var(--studio-gallery)!important}`
  if(document.brand.colors['--studio-nav'])result+=`.v2-nav__shell{background:var(--nav-glass,var(--studio-nav))!important}`
  if(document.brand.colors['--studio-gallery-text']||document.brand.colors['--studio-on-dark'])result+=`.works-exhibit,.category-intro{color:var(--studio-gallery-text)!important}`
  if(preview&&selecting)result+='[data-studio-id]:hover{outline:2px solid #777166!important;outline-offset:3px;cursor:crosshair!important} [data-studio-kind="text"]:hover{background:#E9E1D355}'
  return result
 },[document.brand,preview,selecting])
 return <SiteContext.Provider value={{document,preview,previewDraftReady,register}}>{css&&<style data-studio-brand="true">{css}</style>}{document.brand.favicon&&<link rel="icon" href={document.brand.favicon}/>} {children}</SiteContext.Provider>
}
export function SiteText({id,value,source,svg=false}:{id:string;value:ReactNode;source:string;svg?:boolean}){
 const revealWords=useContext(WordRevealContext)
 const {document,preview,register}=useContext(SiteContext);const route=usePathname();const original=typeof value==='string'?value:'';const key=contentKey(id,original);let text=document.text[key]?.value??value
 if(typeof text==='string'&&document.brand.name!=='Neuvo Haus')text=text.replace(/Neuvo Haus|NEUVO HAUS|NEUVO|Neuvo/g,document.brand.name)
 useEffect(()=>{if(preview&&original.trim())register({id:key,kind:'text',value:typeof text==='string'?text:original,original,source,route})},[preview,key,text,original,source,route,register])
 if(revealWords&&!svg&&typeof text==='string')return <WordRevealText text={text} studioId={preview?key:undefined}/>
 if(!preview||!original.trim())return <>{text}</>
 if(svg)return <tspan data-studio-id={key} data-studio-kind="text">{text}</tspan>
 return <span data-studio-id={key} data-studio-kind="text" style={{display:'contents'}}>{text}</span>
}
// This component adds no wrapper element: image sizing, link targets and CSS selectors remain intact.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SiteElement=React.forwardRef<unknown,{component:ElementType;cmsId:string;cmsSource:string;cmsInstance?:string|number;[key:string]:any}>(function SiteElement({component:Component,cmsId,cmsSource,cmsInstance,...props},ref){
 const {document,preview,register}=useContext(SiteContext);const route=usePathname();const output={...props}
 const instance=cmsInstance===undefined?'':':'+cmsInstance
 for(const attr of ['src','poster','href'] as const){const original=props[attr];if(typeof original!=='string'||!original)continue;const kind=attr==='href'?'link':'asset';const key=contentKey(`${cmsId}${instance}:${attr}`,original);output[attr]=(kind==='asset'?document.assets:document.links)[key]??original
  if(attr==='src'&&document.brand.logo&&/(?:neuvo.*logo|logo.*neuvo|\/logo\.|wordmark)/i.test(original)&&!/^video|source$/.test(String(Component)))output[attr]=document.brand.logo
  if(preview){output['data-studio-id']=key;output['data-studio-kind']=kind}
 }
 for(const attr of ['alt','title','placeholder','aria-label']){const original=props[attr];if(typeof original!=='string'||!original)continue;const key=contentKey(`${cmsId}:${attr}`,original);output[attr]=document.text[key]?.value??original;if(document.brand.name!=='Neuvo Haus')output[attr]=output[attr].replace(/Neuvo Haus|NEUVO HAUS|NEUVO|Neuvo/g,document.brand.name);if(preview&&attr==='placeholder'&&!output['data-studio-id']){output['data-studio-id']=key;output['data-studio-kind']='text'}}
 useEffect(()=>{if(!preview)return;for(const attr of ['src','poster','href']){const original=props[attr];if(typeof original==='string'&&original)register({id:contentKey(`${cmsId}${instance}:${attr}`,original),kind:attr==='href'?'link':'asset',value:output[attr],original,source:cmsSource,route,label:attr==='poster'?'Video cover':props.alt||props['aria-label']||undefined})}},[preview,cmsId,cmsSource,instance,route,register,props.src,props.poster,props.href,output.src,output.poster,output.href]) // eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{if(!preview)return;for(const attr of ['alt','title','placeholder','aria-label']){const original=props[attr];if(typeof original==='string'&&original)register({id:contentKey(`${cmsId}:${attr}`,original),kind:'text',value:output[attr],original,source:cmsSource,route})}},[preview,cmsId,cmsSource,route,register,props.alt,props.title,props.placeholder,props['aria-label'],document.text]) // eslint-disable-line react-hooks/exhaustive-deps
 if(typeof output.src==='string'&&typeof Component!=='string'&&(output.src.startsWith('/api/studio/media/')||output.src!==props.src))output.unoptimized=true
 if(ref)output.ref=ref
 return <Component {...output}/>
})
export function useSiteValue(id:string,original:string,source:string){
 const {document,preview,register}=useContext(SiteContext);const route=usePathname();const key=contentKey(id,original);const value=document.text[key]?.value??original
 useEffect(()=>{if(preview)register({id:key,kind:'text',value,original,source,route})},[preview,key,value,original,source,route,register])
 return value
}
export function useSiteAsset(id:string,source:string){
 const {document,preview,register}=useContext(SiteContext);const route=usePathname();const value=document.assets[id]||''
 useEffect(()=>{if(preview)register({id,kind:'asset',value,original:'',source,route})},[preview,id,value,source,route,register])
 return value
}
export function useSiteLink(id:string,source:string,label:string){
 const {document,preview,register}=useContext(SiteContext);const route=usePathname();const value=document.links[id]||''
 useEffect(()=>{if(preview)register({id,kind:'link',value,original:'',source,route,label})},[preview,id,value,source,route,label,register])
 return value
}
