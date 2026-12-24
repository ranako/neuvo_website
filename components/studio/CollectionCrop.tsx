'use client'
import { useEffect, useRef, useState } from 'react'

export function CollectionCrop({file,width,height,round,fillOnly=false,onClose,onApply}:{
 file:File; width:number; height:number; round:boolean; fillOnly?:boolean; onClose:()=>void; onApply:(file:File)=>void
}){
 const dialog=useRef<HTMLDialogElement>(null)
 const canvas=useRef<HTMLCanvasElement>(null)
 const [image,setImage]=useState<HTMLImageElement>()
 const [fit,setFit]=useState(false)
 const [zoom,setZoom]=useState(1)
 const [x,setX]=useState(50)
 const [y,setY]=useState(50)
 const [error,setError]=useState('')
 useEffect(()=>{
  dialog.current?.showModal()
  const url=URL.createObjectURL(file)
  const source=new Image()
  source.onload=()=>setImage(source)
  source.onerror=()=>setError('This image could not be opened.')
  source.src=url
  return()=>{source.onload=null;source.onerror=null;URL.revokeObjectURL(url)}
 },[file])
 useEffect(()=>{
  if(!image||!canvas.current)return
  const ctx=canvas.current.getContext('2d')
  if(!ctx)return
  const scale=(fit&&!fillOnly?Math.min:Math.max)(width/image.naturalWidth,height/image.naturalHeight)*zoom
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale
  ctx.clearRect(0,0,width,height)
  ctx.drawImage(image,(width-w)*x/100,(height-h)*y/100,w,h)
 },[image,width,height,zoom,x,y,fit,fillOnly])
 function apply(){
  canvas.current?.toBlob(blob=>{
   if(blob)onApply(new File([blob],file.name.replace(/\.[^.]+$/,'')+'-crop.'+(blob.type==='image/webp'?'webp':'png'),{type:blob.type}))
   else setError('The crop could not be saved.')
  },'image/webp',.92)
 }
 return <dialog ref={dialog} className="studio-dialog studio-crop" onCancel={event=>{event.preventDefault();onClose()}}>
  <h2>Preview and crop</h2>
  <p>{width} × {height} px output</p>{fillOnly?<p>Project images fill their frames. Keep important details near the centre for smaller layouts.</p>:<label>Framing<select value={fit?'fit':'fill'} onChange={e=>{setFit(e.target.value==='fit');setZoom(1)}}><option value="fill">Fill frame</option><option value="fit">Fit entire image</option></select></label>}
  <canvas ref={canvas} width={width} height={height} aria-label="Image crop preview" style={{borderRadius:round?'50%':undefined}} />
  {error&&<p role="alert">{error}</p>}
  {([['Zoom',zoom,setZoom,1,3,.01],['Horizontal position',x,setX,0,100,1],['Vertical position',y,setY,0,100,1]] as const).map(([label,value,set,min,max,step])=><label key={label}>{label}<input type="range" value={value} min={min} max={max} step={step} onChange={e=>set(Number(e.target.value))}/></label>)}
  <div className="studio-toolbar__actions">
   <button type="button" onClick={onClose}>Cancel</button>
   <button type="button" onClick={()=>onApply(file)}>Use original</button>
   <button type="button" className="studio-primary" disabled={!image} onClick={apply}>Upload crop</button>
  </div>
 </dialog>
}
