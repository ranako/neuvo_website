'use client'
import { CollectionCrop } from './CollectionCrop'
import { useState } from 'react'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { faqPages, reviewPages, type Collections, type CollectionKey } from '@/lib/studio/collections'
import { editableCollection } from '@/lib/studio/collection-import'
import { contentKey, type TextEntry, type StudioDocument } from '@/lib/studio/schema'
import { pageLabel } from '@/lib/studio/content-navigation'

const imageGuides = {
 cover: ['2400 × 1600 px · Selected Projects (3:2)', 'Works category cards are 1.65:1 on standard layouts and 1.12:1 on small screens. The sticky layout varies by screen. Keep essential artwork centred.'],
 gallery: ['2500 × 2000 px · 5:4 mobile gallery frame', 'Desktop case study frames vary with the viewport. Leave room around text or logos for cropping.'],
 member: ['1200 × 1500 px · 4:5 portrait', 'Our Story team cards. Keep the face near the upper centre.'],
 testimonial: ['800 × 800 px · square', 'Testimonial portraits. Centre the face so it fits the round homepage avatar.'],
}
const labels = {members:'Members', testimonials:'Testimonials', faqs:'FAQs', projects:'Projects'}
type Row = Collections[CollectionKey][number]
type Field = [key: string, label: string, type?: 'long'|'image'|'list']
const fields: Record<CollectionKey, Field[]> = {
 members:[['name','Name'],['role','Role'],['image','Portrait','image'],['bio','Bio','long'],['link','Profile URL']],
 testimonials:[['name','Client name'],['role','Job title'],['company','Company'],['quote','Quote','long'],['image','Portrait','image']],
 faqs:[['question','Question'],['answer','Answer','long']],
 projects:[['title','Project title'],['slug','URL slug'],['description','Description','long'],['image','Works cover image','image'],['frames','Gallery images','list'],['galleryVideos','Gallery videos','list'],['services','Services, one per line','list']],
}

function newRow(key:CollectionKey):Row {
 const common={id:crypto.randomUUID(),archived:false}
 switch(key){
  case 'members':return {...common,name:'',role:'',image:'',bio:'',link:''}
  case 'testimonials':return {...common,name:'',role:'',company:'',quote:'',image:'',pages:['/']}
  case 'faqs':return {...common,question:'',answer:'',pages:['/our-story']}
  case 'projects':return {...common,title:'',slug:'',description:'',image:'',frames:[],services:[],categories:[],featured:false}
 }
}

type Props={
 initialSelected?:string
 collection:CollectionKey
 onHeading:(id:string,entry:TextEntry)=>void
 busy:boolean
 onUpload:(files:File[],apply:(urls:string[])=>void)=>void
 document:StudioDocument
 onUpdate:(key:CollectionKey,rows:Row[])=>void
 onPreview:(path:string)=>void
 onPick:(kind:'image'|'video',apply:(url:string)=>void)=>void
}
export function CollectionsEditor({initialSelected,collection:key,document,busy,onHeading,onUpload,onUpdate,onPreview,onPick}:Props){
 const [crop,setCrop]=useState<{files:File[];done:File[];width:number;height:number;round:boolean;apply:(urls:string[])=>void}>()
 const [deleting,setDeleting]=useState(false)
 const [faqPage,setFaqPage]=useState(faqPages[0])
 const [selected,setSelected]=useState(initialSelected??'')
 const [search,setSearch]=useState('')
 const rows:Row[]=editableCollection(document,key)
 const visibleRows=key==='faqs'?rows.filter(item=>'pages' in item&&item.pages.includes(faqPage)):rows
 const row=rows.find(item=>item.id===selected)
 const index=rows.findIndex(item=>item.id===selected)
 const title=(item:Row)=>'name' in item?item.name:'question' in item?item.question:item.title
 const patch=(values:Record<string,unknown>)=>onUpdate(key,rows.map(item=>item.id===selected?{...item,...values}:item))
 const move=(offset:number)=>{
  const next=[...rows]
  const neighbor=visibleRows[visibleRows.findIndex(item=>item.id===selected)+offset]
  const target=neighbor?rows.indexOf(neighbor):-1
  if(index<0||target<0||target>=rows.length)return
  const [item]=next.splice(index,1)
  next.splice(target,0,item)
  onUpdate(key,next)
 }
 const assignment=key==='projects'?'categories':'pages'
 const options=key==='projects'?WORK_PROGRAMMES.map(c=>[c.id,c.title]):key==='faqs'?faqPages.map(p=>[p,pageLabel(p)]):key==='testimonials'?reviewPages.map(p=>[p,pageLabel(p)]):[]
 const selectedValues=(row&&assignment in row?row[assignment as keyof typeof row]:[]) as unknown as string[]
 return <>
  <h1>{labels[key]}</h1>
  {key==='projects'&&<details className="studio-media-path"><summary>Project section headings</summary>
   {([['work-selected-heading','Selected Projects','Works selected projects heading','components/work/WorkExhibition.tsx','/work'],['work-gallery-index-title','A body of work.','Works page heading','components/work/WorkGallery.tsx','/work']] as const).map(([id,original,label,source,route])=>{
    const field=contentKey(id,original)
    return <label key={id}>{label}<input value={document.text[field]?.value??original} onChange={event=>onHeading(field,{value:event.target.value,original,source,route})}/></label>
   })}
  </details>}
  <p className="studio-intro">Add and organise entries here, then save a draft and publish when ready.</p>
  {key==='faqs'&&<nav className="studio-collection-pages" aria-label="FAQ pages">{faqPages.map(page=><button type="button" key={page} aria-pressed={faqPage===page} onClick={()=>{setFaqPage(page);setSelected('');setSearch('')}}>{pageLabel(page)}</button>)}</nav>}
  <div className="studio-entry-tools">
   <label>Search entries<input type="search" value={search} onChange={e=>setSearch(e.target.value)} /></label>
   <button type="button" className="studio-primary" disabled={busy} onClick={()=>{const item=newRow(key);if(key==='faqs'&&'pages' in item)item.pages=[faqPage];onUpdate(key,[...rows,item]);setSelected(item.id);setDeleting(false);setSearch('')}}>Add {key==='faqs'?'FAQ':key.slice(0,-1)}</button>
  </div>
  <ul className="studio-entry-list" aria-label={labels[key]+' entries'}>
   {visibleRows.filter(item=>title(item).toLowerCase().includes(search.trim().toLowerCase())).map(item=><li key={item.id}>
    <button type="button" aria-pressed={selected===item.id} disabled={busy} onClick={()=>{setSelected(item.id);setDeleting(false)}}>
     <strong>{title(item)||'Untitled'}</strong>{item.archived&&<small>Archived</small>}
    </button>
   </li>)}
   {!visibleRows.some(item=>title(item).toLowerCase().includes(search.trim().toLowerCase()))&&<li className="studio-help">{search.trim()?'No matching entries.':'No entries yet.'}</li>}
  </ul>
  {row&&<fieldset disabled={busy} className="studio-group studio-collection-entry">
   <h2>{title(row)||'Untitled entry'}</h2>
   {key==='projects'&&<nav className="studio-entry-jumps" aria-label="Project fields">
    {[['title','Details'],['image','Media'],['placement','Placement']].map(([id,label])=><button type="button" key={id} onClick={()=>{const target=window.document.getElementById('studio-project-'+id);target?.focus({preventScroll:true});target?.scrollIntoView({block:'nearest'})}}>{label}</button>)}
   </nav>}
   <div className="studio-toolbar__actions">
    <button disabled={visibleRows[0]?.id===selected} onClick={()=>move(-1)}>Move up</button>
    <button disabled={visibleRows.at(-1)?.id===selected} onClick={()=>move(1)}>Move down</button>
    <button onClick={()=>patch({archived:!row.archived})}>{row.archived?'Restore entry':'Archive entry'}</button>
    <button type="button" onClick={()=>setDeleting(true)}>Delete entry</button>
    {!row.archived&&<button onClick={()=>onPreview('slug' in row?(row.slug?'/work/studio-preview?previewProject='+encodeURIComponent(row.slug):'/work'):'pages' in row?((key==='faqs'?faqPage:row.pages[0])||'/'):'/our-story')}>Preview entry</button>}
   </div>
   {deleting&&<div role="group" aria-label="Confirm deletion"><p>Delete {title(row)||'this entry'} from the draft? It will be removed from the site when you publish.</p><button type="button" onClick={()=>setDeleting(false)}>Cancel</button> <button type="button" onClick={()=>{onUpdate(key,rows.filter(item=>item.id!==row.id));setSelected('');setDeleting(false)}}>Confirm delete</button></div>}
   {fields[key].map(([field,label,type])=>{
    const value=(row as unknown as Record<string,string|string[]>)[field]
    const text=Array.isArray(value)?value.join('\n'):value??''
    const update=(value:string)=>patch({[field]:type==='list'?value.split('\n'):value})
    const picker=(type==='image'||field==='frames'||field==='galleryVideos')&&<button type="button" onClick={()=>onPick(field==='galleryVideos'?'video':'image',url=>patch({[field]:type==='image'?url:[...((value as string[]|undefined)??[]).filter(Boolean),url]}))}>Choose {type==='image'?'image':'media'}</button>
    const photos=type==='image'||field==='frames'
    const paths=(Array.isArray(value)?value:[value]).filter(path=>path?.startsWith('/')&&!path.startsWith('//'))
    const guide=photos?imageGuides[field==='frames'?'gallery':key==='projects'?'cover':key==='members'?'member':'testimonial']:undefined
    const modifyPhoto=(index:number,offset?:number)=>{
     const next=[...paths]
     const [path]=next.splice(index,1)
     if(offset!==undefined)next.splice(index+offset,0,path)
     patch({[field]:field==='frames'?next:''})
    }
    return <div key={field} id={key==='projects'?'studio-project-'+field:undefined} tabIndex={key==='projects'&&['title','image'].includes(field)?-1:undefined} className={photos?'studio-collection-photos':undefined}>{guide&&<><h3>{label}</h3><p className="studio-image-guide"><strong>{guide[0]}</strong><span>{guide[1]}</span><span>WebP or JPEG recommended. Aim for {field==='frames'||key==='projects'?'under 1 MB':'under 400 KB'} when practical. Upload limit 30 MB per file.</span></p></>}
     {photos&&paths.length>0&&<ul className="studio-photo-list">{paths.map((path,i)=><li key={path+i}>
      <img src={path} alt="" loading="lazy"/>
      <span>{field==='frames'?'Image '+(i+1):'Current image'}</span>
      {field==='frames'&&<><button type="button" disabled={!i} aria-label={'Move image '+(i+1)+' earlier'} onClick={()=>modifyPhoto(i,-1)}>↑</button><button type="button" disabled={i===paths.length-1} aria-label={'Move image '+(i+1)+' later'} onClick={()=>modifyPhoto(i,1)}>↓</button></>}
      <button type="button" aria-label={'Remove '+label.toLowerCase()+' '+(i+1)} onClick={()=>modifyPhoto(i)}>Remove</button>
     </li>)}</ul>}
     {photos?<details className="studio-media-path"><summary>Edit image {field==='frames'?'paths':'path'}</summary><label>{label}{field==='frames'?<textarea value={text} onChange={e=>update(e.target.value)} onBlur={e=>patch({[field]:e.target.value.split('\n').map(v=>v.trim()).filter(Boolean)})}/>:<input value={text} onChange={e=>update(e.target.value)}/>}</label></details>:<label>{label}{field==='slug'&&<small className="studio-help"> /work/{text||'project-name'} · Lowercase letters, numbers and hyphens</small>}{type==='long'||type==='list'?
      <textarea rows={4} value={text} onChange={e=>update(e.target.value)} onBlur={e=>{if(type==='list')patch({[field]:e.target.value.split('\n').map(v=>v.trim()).filter(Boolean)})}}/>:
      <input value={text} spellCheck={field==='slug'?false:undefined} onChange={e=>update(e.target.value)}/>}</label>}{photos&&<label className="studio-upload"><span>{busy?'Uploading…':field==='frames'?'Upload photos':'Upload photo'}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml" multiple={field==='frames'} disabled={busy} onChange={e=>{const files=Array.from(e.currentTarget.files??[]);e.currentTarget.value='';if(!files.length)return
const apply=(urls:string[])=>patch({[field]:field==='frames'?[...paths,...urls]:urls[0]})

const [width,height]=field==='frames'?[2500,2000]:key==='projects'?[2400,1600]:key==='members'?[1200,1500]:[800,800]
setCrop({files,done:[],width,height,round:key==='testimonials',apply})}}/></label>}{picker}</div>
   })}
   {!!options.length&&<fieldset id={key==='projects'?'studio-project-placement':undefined} tabIndex={key==='projects'?-1:undefined}><legend>{key==='projects'?'Existing categories':'Show on pages'}</legend>{options.map(([value,label])=><label className="studio-toggle" key={value}><input type="checkbox" checked={selectedValues.includes(value)} onChange={e=>patch({[assignment]:e.target.checked?[...selectedValues,value]:selectedValues.filter(p=>p!==value)})}/>{label}</label>)}</fieldset>}
   {'featured' in row&&<label className="studio-toggle"><input type="checkbox" checked={row.featured} onChange={e=>patch({featured:e.target.checked})}/>Feature on the homepage</label>}
   {'featured' in row&&<label className="studio-toggle"><input type="checkbox" checked={row.selectedForWork??false} onChange={e=>patch({selectedForWork:e.target.checked})}/>Show in Selected Projects on Works</label>}
   {key==='testimonials'&&<p className="studio-help">Only publish quotes you have permission to use.</p>}
  </fieldset>}
  {crop&&<CollectionCrop key={crop.done.length} {...crop} file={crop.files[0]} onClose={()=>setCrop(undefined)} onApply={file=>{const done=[...crop.done,file];if(crop.files.length>1)setCrop({...crop,files:crop.files.slice(1),done});else{setCrop(undefined);onUpload(done,crop.apply)}}}/>}
 </>
}
