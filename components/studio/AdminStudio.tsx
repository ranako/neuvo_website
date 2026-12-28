'use client'
import { useCallback,useEffect,useRef,useState } from 'react'
import Link from 'next/link'
import { Type as TypeIcon,ArrowLeft,ArrowUpRight,Check,ChevronRight,ImageIcon,LayoutTemplate,LogOut,Monitor,MousePointer2,Palette,Rotate3D,Save,Search,Smartphone,Upload,Undo2,History,ExternalLink,X,RefreshCw } from 'lucide-react'
import { siteRoutes,type StudioDocument } from '@/lib/studio/schema'
import catalogue from '@/lib/studio/catalogue.json'
import './studio.css'
import { CollectionCrop } from './CollectionCrop'
import { CollectionsEditor } from './CollectionsEditor'
import type { CollectionKey } from '@/lib/studio/collections'
import { projectLists } from '@/lib/studio/collections'
import { TypographyEditor } from './TypographyEditor'
import { PagesContentEditor,fieldOwner } from './PagesContentEditor'
import { PageColorEditor } from './PageColorEditor'
import type { PaintRole } from '@/lib/studio/paint-colors'
import { ColorSystemEditor,type ColorSelection } from './ColorSystemEditor'
import { pageLabel,type ContentField } from '@/lib/studio/content-navigation'
import { studioBookingKey, studioDiscordInvite, studioDiscordKey, studioEmail, studioEmailKey, studioSocials } from '@/lib/studio/site-links'
import { webLink } from '@/lib/studio/external-links'
import { servicePreviewField } from '@/lib/studio/service-previews'
import { services as pricingServices } from '@/components/pricing/services'
type Release={id:number;note:string;created:string}
type Initial={document:StudioDocument;revision:number;updated:string;history:Release[]}
type Field=ContentField
type Media={id:string;name:string;mime:string;size:number;created:string}
const sections=[{id:'overview',label:'Overview',Icon:Monitor},{id:'pages',label:'Pages & content',Icon:LayoutTemplate},{id:'site-links',label:'Site links',Icon:ExternalLink},{id:'projects',label:'Projects',Icon:LayoutTemplate},{id:'members',label:'Members',Icon:LayoutTemplate},{id:'testimonials',label:'Testimonials',Icon:LayoutTemplate},{id:'faqs',label:'FAQs',Icon:LayoutTemplate},{id:'brand',label:'Brand Studio',Icon:Palette},{id:'scene',label:'3D & background',Icon:Rotate3D},{id:'media',label:'Media library',Icon:ImageIcon},{id:'history',label:'Publish history',Icon:History}] as const
const navigation=[
 {label:'Workspace',ids:['overview']},
 {label:'Content',ids:['pages','site-links','projects','members','testimonials','faqs']},
 {label:'Design',ids:['brand','scene']},
 {label:'Assets & publishing',ids:['media','history']},
]
const labelRoute=pageLabel
const projectImageField=/^(?:0229e7c57cf2|bc469839640d|14052e3f7569|25125db06af5):/
async function api(url:string,body?:unknown){const response=await fetch(url,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});const result=await response.json();if(!response.ok)throw new Error(result.error||'The request failed. Please try again.');return result}
export function AdminStudio({initial,setup,email,customStorage=false,hostedStorage=false}:{initial:Initial|null;setup:boolean;email:string;customStorage?:boolean;hostedStorage?:boolean}){
 const [signedIn,setSignedIn]=useState(Boolean(initial));const [authError,setAuthError]=useState('');const [busy,setBusy]=useState(false)
 const [document,setDocument]=useState(initial?.document);const [revision,setRevision]=useState(initial?.revision||0);const [releases,setReleases]=useState(initial?.history||[])
 const [uploadCrop,setUploadCrop]=useState<{file:File;apply:(file:File)=>void;width:number;height:number;round:boolean;fillOnly:boolean}>()
 const [projectToEdit,setProjectToEdit]=useState('')
 const [workspaceView,setWorkspaceView]=useState<'edit'|'split'|'preview'>('edit')
 const [section,setSection]=useState<string>('overview');const [route,setRoute]=useState('/');const [mobile,setMobile]=useState(false);const [selecting,setSelecting]=useState(false)
 const [fields,setFields]=useState<Record<string,Field>>({});const [selected,setSelected]=useState('');const [previewReady,setPreviewReady]=useState(false)
 const [brandPicking,setBrandPicking]=useState(true)
 const [colorResult,setColorResult]=useState<{token:string;count:number}|null>(null)
 const [paintRoles,setPaintRoles]=useState<PaintRole[]>([])
 const [colorSelection,setColorSelection]=useState<ColorSelection|null>(null)
 const activeColor=useRef<string|null>(null)
 const previewColor=useCallback((token:string|null)=>{activeColor.current=token;setColorResult(null);frame.current?.contentWindow?.postMessage({type:'studio-color-focus',token},location.origin)},[])
 const requestedRoute=useRef<string|null>(null);const routeRef=useRef(route);routeRef.current=route
 const revealPreview=()=>setWorkspaceView(view=>view==='edit'?(window.innerWidth<=800?'preview':'split'):window.innerWidth<=800?'preview':view)
 const chooseRoute=(next:string)=>{requestedRoute.current=next;setPreviewReady(false);setRoute(next);setSelected('');setPaintRoles([]);setColorSelection(null)}
 const [dirty,setDirty]=useState(false);const [status,setStatus]=useState('');const [error,setError]=useState('');const [media,setMedia]=useState<Media[]>([]);const [picker,setPicker]=useState('');const [publishOpen,setPublishOpen]=useState(false);const [note,setNote]=useState('')
 const collectionPicker=useRef<((url:string)=>void)|null>(null)
 const frame=useRef<HTMLIFrameElement>(null);const canvas=useRef<HTMLDivElement>(null);const [previewSize,setPreviewSize]=useState({scale:1,height:800});const docRef=useRef(document);docRef.current=document
 useEffect(()=>{if(!canvas.current)return;const element=canvas.current;const measure=()=>{const width=mobile?390:1280;const scale=mobile?Math.min(1,element.clientWidth/390,element.clientHeight/844):Math.min(1,element.clientWidth/width);setPreviewSize({scale,height:mobile?844:element.clientHeight/Math.max(scale,.1)})};const observer=new ResizeObserver(measure);observer.observe(element);measure();return()=>observer.disconnect()},[mobile,signedIn])
 useEffect(()=>{if(!signedIn)return;let alive=true;void api('/api/studio/media').then(items=>{if(alive)setMedia(items)}).catch(()=>{if(alive)setError('Media previews could not be loaded. Open Media library to retry.')});return()=>{alive=false}},[signedIn])
 const refresh=useCallback(async()=>{const result=await api('/api/studio/document');setDocument(result.document);setRevision(result.revision);setReleases(result.history);setDirty(false)},[])
 useEffect(()=>{const receive=(event:MessageEvent)=>{
  if(event.origin!==location.origin||event.source!==frame.current?.contentWindow)return
  if(event.data?.type==='studio-ready'&&docRef.current){if(requestedRoute.current&&requestedRoute.current.split('?')[0]!==event.data.route)return;requestedRoute.current=null;if(siteRoutes.includes(event.data.route)||event.data.route==='/work/studio-preview'){const loaded=new URL(frame.current?.contentWindow?.location.href||location.href);loaded.searchParams.delete('studio-preview');setRoute(loaded.pathname+loaded.search)}frame.current?.contentWindow?.postMessage({type:'studio-draft',document:docRef.current,selecting:section==='pages'&&selecting,colorPicking:section==='brand'&&brandPicking},location.origin)}
  if(event.data?.type==='studio-fields'){if(event.data.route===routeRef.current){setPreviewReady(true);if(activeColor.current)frame.current?.contentWindow?.postMessage({type:'studio-color-focus',token:activeColor.current},location.origin)};setFields(previous=>{const next={...previous};for(const field of event.data.fields as Field[])next[field.id]=field;return next})}
  if(event.data?.type==='studio-paint-roles'&&event.data.route===routeRef.current)setPaintRoles(previous=>Array.from(new Map([...previous,...(event.data.roles||[])].map(role=>[role.token,role])).values()))
  if(event.data?.type==='studio-color-select'){if(event.data.matches?.length){setPaintRoles(previous=>Array.from(new Map([...previous,...(event.data.roles||[]).filter((role:PaintRole)=>event.data.matches.some((match:{token:string})=>match.token===role.token))].map(role=>[role.token,role])).values()));setColorSelection({id:Date.now(),matches:event.data.matches})}else setStatus('This is media or a transparent area. Select the section behind it, replace the media in Pages & content, or edit the 3D material in 3D & background.')}
  if(event.data?.type==='studio-color-result')setColorResult({token:event.data.token,count:event.data.count})
  if(event.data?.type==='studio-select'&&section==='pages'){const id=event.data.id;const field=fields[id]||(catalogue as Field[]).find(item=>item.id===id);setSelected(id);if(id===studioDiscordKey||id===studioEmailKey||id===studioBookingKey||studioSocials.some(profile=>profile.id===id))setSection('site-links');else if(field)setSection(fieldOwner(field));if(window.innerWidth<=800)setWorkspaceView('edit');setSelecting(false)}
  if(event.data?.type==='studio-scene-error')setError(event.data.message)
  if(event.data?.type==='studio-focus-result'&&!event.data.visible)setStatus('This item is inside a menu or tab. Open it in the preview to see it.')
 };window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[selecting,section,brandPicking,fields])
 useEffect(()=>{if(document){frame.current?.contentWindow?.postMessage({type:'studio-draft',document,selecting:section==='brand'?false:selecting,colorPicking:section==='brand'&&brandPicking},location.origin);if(activeColor.current)frame.current?.contentWindow?.postMessage({type:'studio-color-focus',token:activeColor.current},location.origin)}},[document,selecting,section,brandPicking])
 useEffect(()=>{const leave=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',leave);return()=>window.removeEventListener('beforeunload',leave)},[dirty])
 useEffect(()=>{
  if(!picker&&!publishOpen)return
  const previous=window.document.activeElement as HTMLElement|null
  const handle=(event:KeyboardEvent)=>{if(event.key==='Escape'){setPicker('');setPublishOpen(false)}if(event.key==='Tab'){const items=Array.from(window.document.querySelectorAll<HTMLElement>('.studio-dialog button:not(:disabled),.studio-dialog input:not(:disabled),.studio-dialog a[href]'));const first=items[0],last=items[items.length-1];if(event.shiftKey&&window.document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&window.document.activeElement===last){event.preventDefault();first?.focus()}}}
  window.addEventListener('keydown',handle);return()=>{window.removeEventListener('keydown',handle);previous?.focus()}
 },[picker,publishOpen])

 const update=(change:(d:StudioDocument)=>StudioDocument)=>{setDocument(previous=>previous?change(previous):previous);setDirty(true);setStatus('');setError('')}
 const perform=async(task:()=>Promise<void>)=>{setBusy(true);setError('');try{await task()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 const save=async()=>{if(!docRef.current)return revision;for(const profile of studioSocials){const url=docRef.current.links[profile.id];if(url&&!webLink(url,...profile.domains))throw new Error('Enter a valid '+profile.label+' profile URL in Site links.')}const result=await api('/api/studio/document',{document:docRef.current,revision});setRevision(result.revision);setDirty(false);setStatus('Draft saved. The live website has not changed.');return result.revision}
 const changeField=(field:Field,value:string)=>{
  const preview=servicePreviewField(field.id)
  if(preview&&value){
   const item=media.find(asset=>value===`/api/studio/media/${asset.id}`)
   const hasVideoExtension=/\.(mp4|webm)(?:[?#]|$)/i.test(value)
   const hasImageExtension=/\.(avif|gif|jpe?g|png|svg|webp)(?:[?#]|$)/i.test(value)
   if((item&&!item.mime.startsWith(preview.mediaType+'/'))||(preview.mediaType==='image'?hasVideoExtension:hasImageExtension)){
    setError(preview.mediaType==='image'?'Choose an image for this card.':'Choose an MP4 or WebM video.');return
   }
  }
  if(field.kind==='asset'&&projectImageField.test(field.id)){
   const item=media.find(asset=>value===`/api/studio/media/${asset.id}`)
   if((item&&!item.mime.startsWith('image/'))||/\.(mp4|webm|glb)(?:[?#]|$)/i.test(value)){
    setError('Use an image here. Add videos under Projects → Media.');return
   }
  }
  update(d=>field.kind==='text'?{...d,text:{...d.text,[field.id]:{value,original:field.original,source:field.source,route:field.route}}}:{...d,[field.kind==='asset'?'assets':'links']:{...d[field.kind==='asset'?'assets':'links'],[field.id]:value}})
 }
 const resetField=(field:Field)=>update(d=>{const key=field.kind==='text'?'text':field.kind==='asset'?'assets':'links';const next={...d[key]};delete next[field.id];return {...d,[key]:next}})
 const listMedia=async()=>setMedia(await api('/api/studio/media'))
 const uploadMedia=async(file:File)=>{
  if(!file.size||file.size>30*1024*1024)throw new Error('Choose a file up to 30 MB.')
  if(hostedStorage){
   const ticket=await api('/api/studio/media',{action:'prepare',name:file.name,size:file.size})
   const response=await fetch(ticket.signedUrl,{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file})
   if(!response.ok)throw new Error('Upload failed. Please try again.')
   return await api('/api/studio/media',{action:'complete',id:ticket.id})
  }
  const form=new FormData();form.set('file',file);const response=await fetch('/api/studio/media',{method:'POST',body:form}),result=await response.json()
  if(!response.ok)throw new Error(result.error);return result
 }

 const prepareImage=(file:File,apply:(file:File)=>void)=>{
  if(!file.type.startsWith('image/')){apply(file);return}
  const square=picker==='favicon', portrait=picker==='collection-image'&&(section==='members'||section==='testimonials')
  const homeCover=route==='/'&&picker.startsWith('bc469839640d:')
  const hero=picker==='collection-project-hero'
  if(servicePreviewField(picker)?.mediaType==='image'){
   setUploadCrop({file,apply,width:880,height:660,round:false,fillOnly:true});return
  }
  const width=hero?1600:square?512:portrait?(section==='members'?1200:800):2400
  const projectArtwork=section==='projects'&&picker==='collection-image'
  setUploadCrop({file,apply,width,height:hero?2000:homeCover?1650:square?512:portrait?(section==='members'?1500:800):1600,round:portrait&&section==='testimonials',fillOnly:projectArtwork||homeCover})
 }
 const openPicker=async(target:string)=>{setPicker(target);await perform(listMedia)}
 const pickerKind=servicePreviewField(picker)?.mediaType??(picker==='story-origin-video'||picker==='collection-video'?'video':picker==='collection-project-hero'||picker==='collection-image'||projectImageField.test(picker)||['logo','favicon','background'].includes(picker)?'image':undefined)
 const chooseAsset=(url:string)=>{if(picker.startsWith('collection-')){collectionPicker.current?.(url);collectionPicker.current=null}else if(picker==='story-origin-video')update(d=>({...d,assets:{...d.assets,[picker]:url}}));else if(picker==='logo'||picker==='favicon')update(d=>({...d,brand:{...d.brand,[picker]:url}}));else if(picker==='model'||picker==='background')update(d=>({...d,scene:{...d.scene,[picker]:url}}));else{const field=servicePreviewField(picker)||fields[picker]||(catalogue as Field[]).find(f=>f.id===picker);if(field)changeField(field,url)}setPicker('');setStatus('Asset selected in your draft.')}
 const chooseLibraryAsset=(url:string)=>void perform(async()=>{
  const asset=media.find(item=>url==='/api/studio/media/'+item.id)
  if(!asset?.mime.startsWith('image/')){chooseAsset(url);return}
  const response=await fetch(url)
  if(!response.ok)throw new Error('The image could not be loaded for cropping.')
  const source=new File([await response.blob()],asset.name,{type:asset.mime})
  prepareImage(source,file=>void perform(async()=>{
   if(file===source){chooseAsset(url);return}
   const result=await uploadMedia(file)
   await listMedia()
   chooseAsset('/api/studio/media/'+result.id)
  }))
 })

 if(!signedIn)return <div className="studio-app studio-auth"><Link href="/" className="studio-back"><ArrowLeft size={16}/> Back to website</Link><div className="studio-auth__body"><Palette size={32}/><h1>Your website.<br/><em>Your studio.</em></h1><p>{setup?'Create the owner account to start editing.':hostedStorage?'Sign in with your approved Supabase Auth account.':'Sign in to manage content, your brand, and the 3D experience.'}</p><form onSubmit={event=>{event.preventDefault();const data=new FormData(event.currentTarget);void perform(async()=>{setAuthError('');await api('/api/studio/auth',{email:data.get('email'),password:data.get('password'),key:data.get('key'),setup});await refresh();setSignedIn(true)})}}>
 {setup&&<><label>One-time setup key<input name="key" required autoComplete="off" spellCheck={false}/></label><p className="studio-help">{hostedStorage?'Use the setup value in ':'Find the key in '}<code>{hostedStorage?'STUDIO_SETUP_KEY':customStorage?'STUDIO_DATA_DIR / setup-key':'.studio/setup-key'}</code>{hostedStorage?' in your server environment.':' in your project folder.'} It is never sent to the public website.</p></>}
 <label>Email address<input name="email" type="email" required autoComplete="username"/></label><label>Password<input name="password" type="password" minLength={setup?12:1} maxLength={200} required autoComplete={setup?'new-password':'current-password'}/></label>
 {(authError||error)&&<p role="alert" className="studio-error">{authError||error}</p>}<button className="studio-primary" disabled={busy}>{busy?'Opening studio…':setup?'Create owner account':'Sign in'}<ArrowUpRight size={17}/></button></form><p className="studio-help">{hostedStorage?'Accounts are managed in Supabase Authentication. Only approved emails can access this studio.':'Changes stay private until you publish them.'}</p></div></div>
 if(!document)return null
 const recentProjects=projectLists(document.collections).projects.slice(0,3)
 const openProjectFromField=(id:string)=>{
  const field=fields[id]||(catalogue as Field[]).find(item=>item.id===id)
  const project=projectLists(document.collections).projects.find(item=>id.includes(':'+item.slug+':')||field?.route==='/work/'+item.slug||field?.original===item.image||new URLSearchParams(route.split('?')[1]).get('previewProject')===item.slug)
  if(!project)return false
  setSection('projects');setProjectToEdit(project.id);setSelected('');setSelecting(false);setWorkspaceView('split')
  chooseRoute('/work/studio-preview?previewProject='+encodeURIComponent(project.slug))
  return true
 }
 const openEditor=(next:string)=>{setSection(next);setWorkspaceView('edit');setSelected('');setSelecting(false)}
 const locatePageField=(id:string)=>{
  const preview=servicePreviewField(id)
  if(!preview&&openProjectFromField(id))return
  revealPreview()
  if(preview){
   setMobile(false)
   setStatus('Hover over the programme in the desktop preview to see its cards.')
  }
  requestAnimationFrame(()=>frame.current?.contentWindow?.postMessage(preview
   ?{type:'studio-paint-focus',selector:`.system-node[data-service="${preview.serviceId}"] .system-pill`}
   :{type:'studio-focus',id},location.origin))
 }
 const changeSiteLink=(id:string,value:string)=>update(d=>({...d,links:{...d.links,[id]:value.trim()}}))
 const editValue=(field:Field)=>field.kind==='text'?(document.text[field.id]?.value??field.original):(field.kind==='asset'?document.assets[field.id]:document.links[field.id])??field.original
 return <div className="studio-app studio-admin" data-workspace-view={workspaceView} data-studio-section={section}>
  <aside className="studio-sidebar"><a className="studio-brand" href="/" target="_blank" rel="noreferrer">Neuvo <span>Website studio</span></a><nav aria-label="Studio">{navigation.map(group=><div className="studio-nav-group" key={group.label} role="group" aria-label={group.label}><span>{group.label}</span>{sections.filter(item=>group.ids.includes(item.id)).map(({id,label,Icon})=><button key={id} aria-current={section===id?'page':undefined} onClick={()=>{setProjectToEdit('');setSection(id);setWorkspaceView(view=>view==='preview'?'edit':view);setSelected('');setSelecting(false);if(id==='media')void perform(listMedia)}}><Icon size={19}/>{label}</button>)}</div>)}</nav><div className="studio-sidebar__bottom"><p>{email||'Website owner'}</p><button onClick={()=>void perform(async()=>{await fetch('/api/studio/auth',{method:'DELETE'});location.reload()})}><LogOut size={17}/> Sign out</button><a href="/" target="_blank" rel="noreferrer">Open live website <ExternalLink size={15}/></a></div></aside>
  <div className="studio-workspace"><header className="studio-toolbar"><div><strong>{sections.find(s=>s.id===section)?.label}</strong><span className={dirty?'studio-state is-dirty':'studio-state'}>{dirty?'Unsaved changes':'Draft workspace'}</span></div><div className="studio-toolbar__actions"><button disabled={busy||!dirty} onClick={()=>void perform(async()=>{await save()})}><Save size={16}/> Save draft</button><button className="studio-primary" disabled={busy} onClick={()=>setPublishOpen(true)}>Publish changes <ArrowUpRight size={16}/></button></div></header>
  {(status||error)&&<div className={error?'studio-notice is-error':'studio-notice'} role={error?'alert':'status'}>{error||status}<button aria-label="Dismiss message" onClick={()=>{setStatus('');setError('')}}><X size={16}/></button></div>}
  <nav hidden={section==='overview'} className="studio-view-bar" aria-label="Workspace view">
   <div className="studio-view-options" role="group" aria-label="Editor layout">
    {(['edit','split','preview'] as const).map(view=><button type="button" key={view} aria-pressed={workspaceView===view} onClick={()=>setWorkspaceView(view)}>{view==='edit'?'Edit':view==='split'?'Side by side':'Preview'}</button>)}
   </div>
   <span>{labelRoute(route.split('?')[0])}</span>
  </nav>
  <div className="studio-split"><section className="studio-editor" aria-label="Website settings">
   {section==='overview'&&<div className="studio-home">
    <header className="studio-home__header">
     <div><h1>Website Studio</h1><p>Choose what to edit, preview your draft, and publish when it’s ready.</p></div>
     <button type="button" onClick={()=>{setSection('pages');chooseRoute('/');setWorkspaceView('preview')}}><Monitor size={18}/> Preview draft</button>
    </header>
    <div className="studio-home__directory">
     {navigation.filter(group=>group.ids[0]!=='overview').map(group=><section key={group.label} aria-label={group.label}>
      <h2>{group.label}</h2>
      {sections.filter(item=>group.ids.includes(item.id)).map(({id,label,Icon})=><button type="button" key={id} onClick={()=>{openEditor(id);if(id==='media')void perform(listMedia)}}><Icon size={18}/><span>{label}</span><ChevronRight size={16}/></button>)}
     </section>)}
    </div>
    {recentProjects.length>0&&<section className="studio-home__projects" aria-labelledby="studio-home-projects"><div><h2 id="studio-home-projects">Project work</h2><button type="button" onClick={()=>openEditor('projects')}>All projects <ArrowUpRight size={16}/></button></div>
     <ul>{recentProjects.map(project=><li key={project.id}><button type="button" onClick={()=>{openEditor('projects');setProjectToEdit(project.id);chooseRoute('/work/studio-preview?previewProject='+encodeURIComponent(project.slug));setWorkspaceView('split')}}>
      <img src={project.image} alt="" loading="lazy"/><strong>{project.title}</strong><ArrowUpRight size={16}/>
     </button></li>)}</ul>
    </section>}
   </div>}
   {section==='pages'&&<>{route==='/our-story'&&<fieldset className="studio-group"><legend>How the studio began</legend><p className="studio-help">Optional MP4 or WebM. Plays silently without controls. The current photo is used as the poster.</p><button type="button" onClick={()=>void openPicker('story-origin-video')}>{document.assets['story-origin-video']?'Replace section video':'Choose or upload section video'}</button>{document.assets['story-origin-video']&&<button type="button" onClick={()=>update(d=>({...d,assets:{...d.assets,'story-origin-video':''}}))}>Use photo only</button>}</fieldset>}<PagesContentEditor onProjects={()=>{setSection('projects');setSelecting(false)}} document={document} fields={fields} media={media} route={route} selected={selected} ready={previewReady} selecting={selecting} onRoute={chooseRoute} onSelect={setSelected} onSelecting={value=>{setSelecting(value);if(value)revealPreview()}} onChange={changeField} onReset={resetField} onReplace={target=>void openPicker(target)} onLocate={locatePageField}/>
    {route==='/pricing'&&<details className="studio-group"><summary>Plan prices</summary><p className="studio-help">Set base prices in INR. The website converts them to USD and GBP.</p>
     {pricingServices.map(service=><fieldset key={service.id}><legend>{service.label}</legend>
      {['Basic','Professional','Enterprise'].map((plan,index)=>{const id=`${service.id}-${index}`;return <label key={id}>{plan} price in INR<input type="number" min={0} step={1} placeholder={String(service.prices[index])} value={document.prices?.[id]??''} onChange={event=>{const value=event.target.value;update(d=>{const prices={...d.prices};if(value==='')delete prices[id];else prices[id]=Number(value);return {...d,prices}})}} /></label>})}
     </fieldset>)}
    </details>}
   </>}
   {section==='site-links'&&<div className="studio-group">
    <h1>Site links</h1>
    <p className="studio-intro">Manage the studio’s profiles and contact links in one place. Changes appear in the draft preview and go live when published.</p>
    <button type="button" onClick={()=>{chooseRoute('/contact');revealPreview()}}>Preview contact page <ArrowUpRight size={16}/></button>
    <fieldset><legend>Social profiles</legend>
     {studioSocials.map(profile=><label key={profile.id}>{profile.label} profile URL<input type="url" maxLength={2048} autoFocus={selected===profile.id} placeholder={`https://${profile.domains[0]}/…`} value={document.links[profile.id]??profile.defaultUrl} onChange={event=>changeSiteLink(profile.id,event.target.value)} /></label>)}
    </fieldset>
    <label>Discord invite URL<input type="url" maxLength={2048} autoFocus={selected===studioDiscordKey} placeholder={studioDiscordInvite()} value={document.links[studioDiscordKey]??studioDiscordInvite()} onChange={event=>changeSiteLink(studioDiscordKey,event.target.value)} /></label>
    <fieldset><legend>Contact & booking</legend>
     <label>Public email address<input type="email" maxLength={254} autoFocus={selected===studioEmailKey} value={document.links[studioEmailKey]?.replace(/^mailto:/i,'')??studioEmail(document.links)} onChange={event=>changeSiteLink(studioEmailKey,event.target.value.trim()?'mailto:'+event.target.value.trim():'')} /></label>
     <p className="studio-help">Updates the public email and mail links. Resend delivers contact form enquiries to hey@neuvohaus.com.</p>
     <label>Cal.com event URL<input type="url" maxLength={2048} autoFocus={selected===studioBookingKey} placeholder="https://cal.com/your-studio/intro" value={document.links[studioBookingKey]??''} onChange={event=>changeSiteLink(studioBookingKey,event.target.value)} /></label>
     <p className="studio-help">Leave blank to use the current booking calendar.</p>
    </fieldset>
   </div>}
   {['projects','members','testimonials','faqs'].includes(section)&&<CollectionsEditor onHeading={(id,entry)=>update(d=>({...d,text:{...d.text,[id]:entry}}))} initialSelected={section==='projects'?projectToEdit:undefined} key={section+projectToEdit} collection={section as CollectionKey} document={document} busy={busy} onUpload={(files,apply)=>void perform(async()=>{const urls:string[]=[];try{for(const file of files){const item=await uploadMedia(file);if(!item.mime.startsWith('image/'))throw new Error('Choose an image file.');urls.push('/api/studio/media/'+item.id)}}finally{if(urls.length)apply(urls)}await listMedia();setStatus('Photos added to your draft.')})} onUpdate={(key,rows)=>update(d=>({...d,collections:{...d.collections,[key]:rows}}))} onPreview={path=>{chooseRoute(path);revealPreview()}} onPick={(kind,apply,target)=>{collectionPicker.current=apply;void openPicker('collection-'+(target??kind))}}/>}
   {['projects','members','testimonials','faqs'].includes(section)&&<details className="studio-project-page-fields" open={selected?true:undefined}><summary>{section==='projects'?'Project page fields':'Page-specific fields'}</summary><PagesContentEditor owner={section} onProjects={()=>{}} document={document} fields={fields} media={media} route={route} selected={selected} ready={previewReady} selecting={selecting} onRoute={chooseRoute} onSelect={setSelected} onSelecting={setSelecting} onChange={changeField} onReset={resetField} onReplace={target=>void openPicker(target)} onLocate={id=>{if(!openProjectFromField(id))frame.current?.contentWindow?.postMessage({type:'studio-focus',id},location.origin)}}/></details>}
   {section==='brand'&&<><h1>A brand, everywhere.</h1><p className="studio-intro">Shared identity settings across the website. An empty override keeps the original design.</p><label>Brand name<input value={document.brand.name} onChange={e=>update(d=>({...d,brand:{...d.brand,name:e.target.value}}))}/></label><label>Default site description<textarea rows={3} value={document.brand.description||''} maxLength={500} placeholder="Keep existing search description" onChange={e=>update(d=>({...d,brand:{...d.brand,description:e.target.value}}))}/></label><div className="studio-group"><h2>Identity assets</h2>{(['logo','favicon']as const).map(key=><label key={key}>{key==='logo'?'Website logo':'Browser icon'}<div className="studio-asset-input"><input placeholder="Keep current asset" value={document.brand[key]} onChange={e=>update(d=>({...d,brand:{...d.brand,[key]:e.target.value}}))}/><button onClick={()=>void openPicker(key)} aria-label={'Choose '+key}><ImageIcon size={18}/></button></div></label>)}<p className="studio-help">Use a transparent logo. Individual artwork can be replaced in Pages & content.</p></div><ColorSystemEditor selection={colorSelection} colors={document.brand.colors} onPreview={previewColor} result={colorResult} onChange={(token,value)=>update(d=>({...d,brand:{...d.brand,colors:{...d.brand.colors,[token]:value}}}))} onReset={token=>update(d=>{const colors={...d.brand.colors};delete colors[token];return {...d,brand:{...d.brand,colors}}})}/><PageColorEditor route={route} roles={paintRoles} colors={document.brand.colors} onChange={(token,value)=>update(d=>({...d,brand:{...d.brand,colors:{...d.brand.colors,[token]:value}}}))} onReset={token=>update(d=>{const colors={...d.brand.colors};delete colors[token];return {...d,brand:{...d.brand,colors}}})} onPreview={previewColor} selection={colorSelection} onLocate={selector=>frame.current?.contentWindow?.postMessage({type:"studio-paint-focus",selector},location.origin)}/><TypographyEditor brand={document.brand} disabled={busy} onChange={patch=>update(d=>({...d,brand:{...d.brand,...patch}}))} onUpload={async file=>{setBusy(true);try{const item=await uploadMedia(file);await listMedia();return item}finally{setBusy(false)}}}/></>}
   {section==='scene'&&<><h1>The mark, in motion.</h1><p className="studio-intro">Adjust the shared 3D scene across Home, Story, Why Us, Work and Contact. Each page limits the model size to keep the full logo visible as it turns.</p><label>Material color<div className="studio-color"><input type="color" value={document.scene.color} onInput={e=>{const value=e.currentTarget.value;update(d=>({...d,scene:{...d.scene,color:value}}))}} onChange={e=>update(d=>({...d,scene:{...d.scene,color:e.target.value}}))}/><span>{document.scene.color}</span></div></label>{([['roughness','Surface roughness',0,1,.01],['metalness','Metallic finish',0,1,.01],['exposure','Studio exposure',.2,3,.05],['scale','Model size',.3,1.8,.05],['speed','Rotation speed',0,4,.1]]as const).map(([key,label,min,max,step])=><label className="studio-range" key={key}><span>{label}<output>{document.scene[key].toFixed(2)}</output></span><input type="range" min={min} max={max} step={step} value={document.scene[key]} onChange={e=>update(d=>({...d,scene:{...d.scene,[key]:Number(e.target.value)}}))}/></label>)}{(['pointer','ambient']as const).map(key=><label className="studio-toggle" key={key}><input type="checkbox" checked={document.scene[key]} onChange={e=>update(d=>({...d,scene:{...d.scene,[key]:e.target.checked}}))}/>{key==='pointer'?'Cursor response':'Ambient background trails'}</label>)}<div className="studio-group"><h2>Scene assets</h2>{(['model','background']as const).map(key=><label key={key}>{key==='model'?'Replace model (.glb)':'Sculpture background image'}<div className="studio-asset-input"><input value={document.scene[key]} placeholder="Keep original" onChange={e=>update(d=>({...d,scene:{...d.scene,[key]:e.target.value}}))}/><button onClick={()=>void openPicker(key)} aria-label={'Choose '+key}><Upload size={17}/></button></div></label>)}<p className="studio-help">Models are centered and fitted automatically. Empty fields restore the original scene. Reduced-motion preferences remain respected.</p></div></>}
   {section==='media'&&<><h1>Everything in its place.</h1><p className="studio-intro">Upload once, then choose the asset from any page. Files are retained so previous releases remain restorable.</p><MediaUpload disabled={busy} onUpload={source=>prepareImage(source,file=>void perform(async()=>{await uploadMedia(file);await listMedia();setStatus('Upload complete. Choose it from a page or Brand Studio.')}))}/><MediaGrid media={media}/></>}
   {section==='history'&&<><h1>A way back.</h1><p className="studio-intro">Every publish saves the previous live website. Restoring loads it into a draft first, so you can preview before publishing.</p>{releases.length?releases.map(release=><article className="studio-release" key={release.id}><History size={20}/><div><h2>{release.note}</h2><p>{new Date(release.created).toLocaleString()}</p></div><button disabled={busy} onClick={()=>{if(dirty&&!window.confirm('Replace your unsaved draft with this release?'))return;void perform(async()=>{const result=await api('/api/studio/document',{action:'restore',id:release.id,revision});setDocument(result.document);setRevision(result.revision);setDirty(false);setStatus('Previous release restored to draft. Preview it before publishing.')})}}>Restore draft <Undo2 size={15}/></button></article>):<div className="studio-empty"><History size={28}/><p>No releases yet.</p><span>Your first publish will save the current website here.</span></div>}</>}
  </section><section className="studio-preview" aria-label="Live draft preview"><div className="studio-preview__bar"><span><span className="studio-dot"/> Live draft preview</span><div><button aria-label="Desktop preview" aria-pressed={!mobile} onClick={()=>setMobile(false)}><Monitor size={17}/></button><button aria-label="Mobile preview" aria-pressed={mobile} onClick={()=>setMobile(true)}><Smartphone size={17}/></button><button aria-label="Reload preview" onClick={()=>{if(frame.current)frame.current.src=frame.current.src}}><RefreshCw size={16}/></button></div></div><div className="studio-preview__tools">{(section==='pages'||section==='brand')&&<label className="studio-select-toggle"><input type="checkbox" aria-label={section==='brand'?'Find colors in preview':undefined} checked={section==='brand'?brandPicking:selecting} onChange={e=>section==='brand'?setBrandPicking(e.target.checked):setSelecting(e.target.checked)}/><MousePointer2 size={15}/>{section==='brand'?(brandPicking?'Find colors in preview':'Browse preview'):selecting?'Select in preview':'Browse preview'}</label>}<select aria-label="Preview page" value={route} onChange={e=>chooseRoute(e.target.value)}>{Array.from(new Set([...siteRoutes,...projectLists(document.collections).projects.map(p=>'/work/'+p.slug),route])).map(path=><option value={path} key={path}>{labelRoute(path)}</option>)}</select></div><div ref={canvas} className={'studio-preview__canvas'+(mobile?' is-mobile':'')}><iframe style={{width:mobile?390:1280,height:previewSize.height,transform:`scale(${previewSize.scale})`}} ref={frame} title="Website draft preview" src={route+(route.includes('?')?'&':'?')+'studio-preview=1'} onLoad={()=>frame.current?.contentWindow?.postMessage({type:'studio-draft',document:docRef.current,selecting:section==='brand'?false:selecting,colorPicking:section==='brand'&&brandPicking},location.origin)}/></div><p className="studio-preview__caption">Draft preview. Save your changes, then publish when ready.</p></section></div></div>
  {uploadCrop&&<CollectionCrop {...uploadCrop} onClose={()=>setUploadCrop(undefined)} onApply={file=>{setUploadCrop(undefined);uploadCrop.apply(file)}}/>}
  {picker&&<div className="studio-dialog-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="media-dialog-title" className="studio-dialog"><div className="studio-dialog__head"><h2 id="media-dialog-title">Choose an asset</h2><button autoFocus aria-label="Close media picker" onClick={()=>setPicker('')}><X size={20}/></button></div><p>Choose an uploaded file, or add a new one. Maximum 30 MB.</p><MediaUpload disabled={busy} kind={pickerKind} onUpload={source=>prepareImage(source,file=>void perform(async()=>{const expected=pickerKind?pickerKind+'/':'';if(expected&&file.type&&!file.type.startsWith(expected))throw new Error('Choose a file that matches this field.');const result=await uploadMedia(file);if(expected&&!result.mime.startsWith(expected))throw new Error('Choose a file that matches this field.');await listMedia();chooseAsset('/api/studio/media/'+result.id)}))}/>{error&&<p role="alert" className="studio-error">{error}</p>}<MediaGrid media={media.filter(item=>pickerKind?item.mime.startsWith(pickerKind+'/'):picker==='model'?item.mime==='model/gltf-binary':!item.mime.startsWith('font/'))} onChoose={chooseLibraryAsset}/></section></div>}
  {publishOpen&&<div className="studio-dialog-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="publish-title" className="studio-dialog studio-dialog--small"><div className="studio-dialog__head"><h2 id="publish-title">Ready to go live?</h2><button autoFocus aria-label="Cancel publishing" onClick={()=>setPublishOpen(false)}><X size={20}/></button></div><p>Your draft content, brand colors and 3D settings will be published together. The previous live version will be saved.</p><label>Release note<input value={note} maxLength={200} placeholder="What changed?" onChange={e=>setNote(e.target.value)}/></label>{error&&<p role="alert" className="studio-error">{error}</p>}<button disabled={busy} className="studio-primary" onClick={()=>void perform(async()=>{const latest=dirty?await save():revision;const result=await api('/api/studio/document',{action:'publish',revision:latest,note});setReleases(result.history);setPublishOpen(false);setStatus('Published. Your live website is up to date.');setNote('')})}>{busy?'Publishing…':'Publish website'}<Check size={17}/></button></section></div>}
 </div>
}
function MediaUpload({onUpload,disabled,kind}:{onUpload:(file:File)=>void;disabled:boolean;kind?:'image'|'video'}){
 const images='image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml'
 const videos='video/mp4,video/webm,.mp4,.webm'
 const accept=kind==='image'?images:kind==='video'?videos:images+','+videos+',.glb'
 return <label className="studio-upload"><Upload size={18}/><span>{disabled?'Uploading…':kind==='video'?'Upload video':kind==='image'?'Upload image':'Upload media'}</span><input type="file" disabled={disabled} accept={accept} onChange={e=>{if(e.target.files?.[0])onUpload(e.target.files[0]);e.target.value=''}}/><small>{kind==='video'?'MP4 or WebM':kind==='image'?'Image files':'Images, video or GLB'} · up to 30 MB</small></label>
}
function MediaGrid({media,onChoose}:{media:Media[];onChoose?:(url:string)=>void}){return <div className="studio-media-grid">{media.map(item=><article key={item.id}>{item.mime.startsWith('image/')?/* eslint-disable-next-line @next/next/no-img-element */<img src={'/api/studio/media/'+item.id} alt={item.name}/>:<div className="studio-media-icon">{item.mime.startsWith('video/')?<Monitor size={32}/>:item.mime.startsWith('font/')?<TypeIcon size={32}/>:<Rotate3D size={32}/>}</div>}<strong>{item.name}</strong><small>{(item.size/1024/1024).toFixed(2)} MB · {item.mime.split('/').pop()}</small>{onChoose?<button onClick={()=>onChoose('/api/studio/media/'+item.id)}>Use this asset <ChevronRight size={16}/></button>:<a target="_blank" rel="noreferrer" href={'/api/studio/media/'+item.id}>Open asset <ExternalLink size={14}/></a>}</article>)}{!media.length&&<div className="studio-empty"><ImageIcon size={28}/><p>No uploads yet.</p><span>Existing website artwork stays in place. Upload a replacement when you need one.</span></div>}</div>}
