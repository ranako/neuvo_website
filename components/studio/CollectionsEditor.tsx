'use client'
import { useState } from 'react'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { collectionDefaults, faqPages, reviewPages, type Collections, type CollectionKey } from '@/lib/studio/collections'
import { editableCollection } from '@/lib/studio/collection-import'
import type { StudioDocument } from '@/lib/studio/schema'
import { pageLabel } from '@/lib/studio/content-navigation'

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
 collection:CollectionKey
 busy:boolean
 onUpload:(files:File[],apply:(urls:string[])=>void)=>void
 document:StudioDocument
 onUpdate:(key:CollectionKey,rows:Row[])=>void
 onPreview:(path:string)=>void
 onPick:(kind:'image'|'video',apply:(url:string)=>void)=>void
}
export function CollectionsEditor({collection:key,document,busy,onUpload,onUpdate,onPreview,onPick}:Props){
 const [faqPage,setFaqPage]=useState(faqPages[0])
 const [selected,setSelected]=useState('')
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
  <p className="studio-intro">Add and organise entries here, then save a draft and publish when ready.</p>
  {key==='faqs'&&<nav className="studio-collection-pages" aria-label="FAQ pages">{faqPages.map(page=><button type="button" key={page} aria-pressed={faqPage===page} onClick={()=>{setFaqPage(page);setSelected('');setSearch('')}}>{pageLabel(page)}</button>)}</nav>}
  <button type="button" className="studio-primary" onClick={()=>{const item=newRow(key);if(key==='faqs'&&'pages' in item)item.pages=[faqPage];onUpdate(key,[...rows,item]);setSelected(item.id);setSearch('')}}>Add {key==='faqs'?'FAQ':key.slice(0,-1)}</button>
  <label>Search entries<input value={search} onChange={e=>setSearch(e.target.value)} /></label>
  <label>Entry<select aria-label="Entry" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose an entry</option>{visibleRows.filter(item=>item.id===selected||title(item).toLowerCase().includes(search.toLowerCase())).map(item=><option key={item.id} value={item.id}>{title(item)||'Untitled'}{item.archived?' (archived)':''}</option>)}</select></label>
  {row&&<fieldset disabled={busy} className="studio-group studio-collection-entry">
   <div className="studio-toolbar__actions">
    <button disabled={visibleRows[0]?.id===selected} onClick={()=>move(-1)}>Move up</button>
    <button disabled={visibleRows.at(-1)?.id===selected} onClick={()=>move(1)}>Move down</button>
    <button onClick={()=>patch({archived:!row.archived})}>{row.archived?'Restore entry':'Archive entry'}</button>
    {!row.archived&&<button onClick={()=>onPreview('slug' in row?(row.slug?'/work/studio-preview?previewProject='+encodeURIComponent(row.slug):'/work'):'pages' in row?((key==='faqs'?faqPage:row.pages[0])||'/'):'/our-story')}>Preview entry</button>}
   </div>
   {fields[key].map(([field,label,type])=>{
    const value=(row as unknown as Record<string,string|string[]>)[field]
    const text=Array.isArray(value)?value.join('\n'):value??''
    const update=(value:string)=>patch({[field]:type==='list'?value.split('\n'):value})
    const picker=(type==='image'||field==='frames'||field==='galleryVideos')&&<button type="button" onClick={()=>onPick(field==='galleryVideos'?'video':'image',url=>patch({[field]:type==='image'?url:[...((value as string[]|undefined)??[]).filter(Boolean),url]}))}>Choose {type==='image'?'image':'media'}</button>
    const photos=type==='image'||field==='frames'
    const paths=(Array.isArray(value)?value:[value]).filter(path=>path?.startsWith('/')&&!path.startsWith('//'))
    return <div key={field} className={photos?'studio-collection-photos':undefined}>{photos&&paths.length>0&&<div className="studio-photo-strip">{paths.map((path,i)=><img key={path+i} src={path} alt={label+' '+(i+1)} loading="lazy" />)}</div>}<label>{label}{type==='long'||type==='list'?
      <textarea rows={4} value={text} onChange={e=>update(e.target.value)} onBlur={e=>{if(type==='list')patch({[field]:e.target.value.split('\n').map(v=>v.trim()).filter(Boolean)})}}/>:
      <input value={text} readOnly={field==='slug'&&collectionDefaults.projects.some(project=>project.id===row.id)} onChange={e=>update(e.target.value)}/>}</label>{photos&&<label className="studio-upload"><span>{busy?'Uploading…':field==='frames'?'Upload photos':'Upload photo'}</span><input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml" multiple={field==='frames'} disabled={busy} onChange={e=>{const files=Array.from(e.currentTarget.files??[]);e.currentTarget.value='';if(files.length)onUpload(files,urls=>patch({[field]:field==='frames'?[...paths,...urls]:urls[0]}))}}/></label>}{picker}</div>
   })}
   {!!options.length&&<fieldset><legend>{key==='projects'?'Existing categories':'Show on pages'}</legend>{options.map(([value,label])=><label className="studio-toggle" key={value}><input type="checkbox" checked={selectedValues.includes(value)} onChange={e=>patch({[assignment]:e.target.checked?[...selectedValues,value]:selectedValues.filter(p=>p!==value)})}/>{label}</label>)}</fieldset>}
   {'featured' in row&&<label className="studio-toggle"><input type="checkbox" checked={row.featured} onChange={e=>patch({featured:e.target.checked})}/>Feature on the homepage</label>}
   {'featured' in row&&<label className="studio-toggle"><input type="checkbox" checked={row.selectedForWork??false} onChange={e=>patch({selectedForWork:e.target.checked})}/>Show in Selected Projects on Works</label>}
   {key==='testimonials'&&<p className="studio-help">Only publish quotes you have permission to use.</p>}
  </fieldset>}
 </>
}
