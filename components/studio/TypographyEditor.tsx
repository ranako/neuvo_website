'use client'
import { useState,type DragEvent } from 'react'
import { Upload,Type,Trash2 } from 'lucide-react'
import { fontAccept,fontFaceCss,fontValue,maxFontBytes,type StudioFont } from '@/lib/studio/fonts'
import type { StudioDocument } from '@/lib/studio/schema'
import './typography-editor.css'

type Brand=StudioDocument['brand']
export function TypographyEditor({brand,disabled,onChange,onUpload}:{brand:Brand;disabled:boolean;onChange:(patch:Partial<Brand>)=>void;onUpload:(file:File)=>Promise<{id:string;name:string;mime:string}>}){
 const [uploading,setUploading]=useState(false),[dragging,setDragging]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState(''),[variable,setVariable]=useState(false)
 const fonts=brand.fonts||[],locked=disabled||uploading
 const add=async(file:File)=>{
  if(locked)return
  setError('');setStatus('')
  if(!/\.(ttf|otf|woff2?)$/i.test(file.name)){setError('Choose a TTF, OTF, WOFF or WOFF2 font file. Plain text files cannot be used as fonts.');return}
  if(!file.size||file.size>maxFontBytes){setError('Choose a font file up to 5 MB.');return}
  if(fonts.length>=30){setError('Remove a font from this brand before adding another. You can keep up to 30.');return}
  setUploading(true)
  try{
   await new FontFace('StudioUploadCheck',await file.arrayBuffer()).load()
   const item=await onUpload(file)
   if(!item.mime.startsWith('font/'))throw new Error('The uploaded file could not be recognized as a font.')
   onChange({fonts:[...fonts,{id:item.id,name:file.name.replace(/\.(ttf|otf|woff2?)$/i,'').slice(0,120),url:`/api/studio/media/${item.id}`,variable}]})
   setStatus('Font added. Choose it below, then save your draft.')
  }catch(cause){setError((cause as Error).name==='SyntaxError'?'This font could not be read. Try exporting it again as WOFF2 or TTF.':(cause as Error).message||'Font upload failed. Try again.')}
  finally{setUploading(false)}
 }
 const drop=(event:DragEvent)=>{event.preventDefault();setDragging(false);if(locked)return;if(event.dataTransfer.files.length!==1){setError('Drop one font file at a time.');return}void add(event.dataTransfer.files[0])}
 const remove=(font:StudioFont)=>{onChange({fonts:fonts.filter(item=>item.id!==font.id),headingFont:brand.headingFont===fontValue(font.id)?'':brand.headingFont,bodyFont:brand.bodyFont===fontValue(font.id)?'':brand.bodyFont});setStatus('Font removed from this draft. Saved releases keep their copy.')}
 return <div className="studio-group studio-typography"><style>{fontFaceCss(fonts)}</style><h2>Typography</h2><p className="studio-help">Choose a built-in font or upload your own for headings and body text.</p>
  <label className={'studio-font-drop'+(dragging?' is-dragging':'')+(locked?' is-disabled':'')} onDragOver={event=>{event.preventDefault();if(!locked)setDragging(true)}} onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setDragging(false)}} onDrop={drop}><Upload size={20}/><span>{uploading?'Checking and uploading font…':'Drop a font file or browse'}</span><input aria-label="Upload a font" type="file" accept={fontAccept} disabled={locked} onChange={event=>{if(event.target.files?.[0])void add(event.target.files[0]);event.target.value=''}}/><small>TTF, OTF, WOFF, WOFF2 · up to 5 MB</small></label>
  <label className="studio-toggle studio-font-variable"><input type="checkbox" checked={variable} disabled={locked} onChange={event=>setVariable(event.target.checked)}/> This upload is a variable font</label>
  {error&&<p className="studio-error" role="alert">{error}</p>}{status&&<p className="studio-help" role="status">{status}</p>}
  {(['headingFont','bodyFont'] as const).map(key=><label key={key}>{key==='headingFont'?'Heading font':'Body font'}<select disabled={uploading} value={brand[key]} onChange={event=>onChange({[key]:event.target.value})}><option value="">Original typography</option><optgroup label="Built-in fonts"><option value="Archivo, sans-serif">Archivo</option><option value="Inter Tight, sans-serif">Inter Tight</option><option value="Kodchasan, sans-serif">Kodchasan</option><option value="Georgia, serif">Georgia</option><option value="system-ui, sans-serif">System sans-serif</option></optgroup>{fonts.length>0&&<optgroup label="Your uploaded fonts">{fonts.map(font=><option key={font.id} value={fontValue(font.id)}>{font.name}{font.variable?' (variable)':''}</option>)}</optgroup>}</select></label>)}
  {fonts.length>0&&<div className="studio-font-list" aria-label="Uploaded fonts">{fonts.map(font=><div key={font.id}><Type size={18}/><span><strong>{font.name}</strong><small style={{fontFamily:fontValue(font.id)}}>Made to mean something.</small></span><button disabled={locked} type="button" aria-label={'Remove '+font.name+' from brand'} onClick={()=>remove(font)}><Trash2 size={16}/></button></div>)}</div>}
  <p className="studio-help">Save your draft to keep uploaded font choices. Publish when the preview is ready. Image and SVG lettering keeps its original artwork.</p>
 </div>
}
