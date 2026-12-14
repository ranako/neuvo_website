import { SceneBridge,type SceneSnapshot,type ScenePose } from '@/lib/scene-handoff'
import type { StudioDocument } from '@/lib/studio/schema'

type Motion=(element:Element,frames:Keyframe[],duration:number,delay?:number,easing?:string)=>Promise<Animation>
const turn=Math.PI*2

/** One prewarmed WebGL canvas, reused across routes and parked when idle. */
export class TransitionMark{
 readonly element:HTMLDivElement
 private viewport:HTMLDivElement
 private frame:HTMLIFrameElement
 private bridge:SceneBridge
 private target:SceneBridge|null=null
 private snapshot:SceneSnapshot|null=null
 private from:ScenePose|null=null
 private start={x:0,y:0,scale:1}
 private generation=0
 private inUse=false
 constructor(){
  this.element=document.createElement('div');this.element.className='route-curtain__mark';this.element.setAttribute('aria-hidden','true')
  this.viewport=document.createElement('div');this.viewport.className='route-curtain__mark-viewport'
  this.frame=document.createElement('iframe');this.frame.src='/hero-scene/index.html?model-only=1&handoff=1';this.frame.title='Neuvo 3D transition emblem';this.frame.tabIndex=-1;this.frame.setAttribute('aria-hidden','true')
  this.viewport.append(this.frame);this.element.append(this.viewport);document.body.append(this.element);this.bridge=new SceneBridge(this.frame)
  // This compiles the original renderer once, rather than creating a context per click.
  void this.bridge.request('ping',{},6500).then(()=>{if(!this.inUse)this.bridge.send('idle')}).catch(()=>{})
 }
 async prepare(scene:StudioDocument['scene'],destination:HTMLIFrameElement|null){
  const generation=++this.generation;this.inUse=true;this.element.dataset.handoff='preparing'
  let snapshot:SceneSnapshot|null=null
  if(destination){this.target=new SceneBridge(destination);try{snapshot=await this.target.request('capture',{freeze:true})}catch{this.target.send('release');this.target.cancel();this.target=null}}
  if(generation!==this.generation)return false
  try{
   if(!snapshot)snapshot=await this.bridge.request('capture',{freeze:false},3500)
   if(generation!==this.generation)return false
   if(!snapshot)throw new Error('Missing scene')
   this.snapshot=snapshot
   const bounds=destination&&this.target?destination.getBoundingClientRect():{left:0,top:0,width:480,height:360}
   Object.assign(this.viewport.style,{left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`})
   const scale=Math.min(.68,(innerWidth<600?156:210)/Math.max(1,snapshot.bounds.height))
   this.start={x:innerWidth/2-bounds.left-(snapshot.bounds.x+snapshot.bounds.width/2)*scale,y:innerHeight*.42-bounds.top-(snapshot.bounds.y+snapshot.bounds.height/2)*scale,scale}
   this.viewport.style.transform=this.transform(this.start.x,this.start.y,scale)
   this.from={...snapshot.pose,rotation:[-.14,-.32,-.08]}
   await this.bridge.request('configure',{snapshot,pose:this.from,settings:scene},3500)
   if(generation!==this.generation)return false
   this.element.dataset.handoff='ready';return true
  }catch{this.cancel();return false}
 }
 async expand(animate:Motion,easing:string){
  if(!this.from)return
  const generation=this.generation
  const measured=await this.bridge.request('capture',{freeze:false})
  if(generation!==this.generation)return
  const scale=Math.max(innerWidth/Math.max(1,measured.bounds.width),innerHeight/Math.max(1,measured.bounds.height))*1.2
  const x=innerWidth/2-parseFloat(this.viewport.style.left||'0')-(measured.bounds.x+measured.bounds.width/2)*scale
  const y=innerHeight/2-parseFloat(this.viewport.style.top||'0')-(measured.bounds.y+measured.bounds.height/2)*scale
  const to={...this.from,rotation:[0,turn,0]}
  this.element.dataset.handoff='expanding'
  this.bridge.send('plan',{from:this.from,to,start:Date.now(),duration:560})
  await animate(this.viewport,[{transform:this.transform(this.start.x,this.start.y,this.start.scale)},{transform:this.transform(x,y,scale)}],560,0,easing)
  if(generation===this.generation)this.element.dataset.handoff='fullscreen'
 }
 async dock(animate:Motion,easing:string){
  if(!this.snapshot||!this.from)return
  const generation=this.generation,duration=720
  this.element.dataset.handoff='spinning'
  const to={...this.snapshot.pose,rotation:[...this.snapshot.pose.rotation]}
  // End on the destination's exact orientation after a real mesh revolution.
  const delta=Math.atan2(Math.sin(to.rotation[1]-this.from.rotation[1]),Math.cos(to.rotation[1]-this.from.rotation[1]))
  to.rotation[1]=this.from.rotation[1]+turn+delta
  this.bridge.send('plan',{from:this.from,to,start:Date.now(),duration})
  if(this.target){
   const rect=this.target.frame.getBoundingClientRect()
   Object.assign(this.viewport.style,{left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`})
   await animate(this.viewport,[
    {transform:this.transform(this.start.x,this.start.y,this.start.scale),offset:0},
    {transform:this.transform(this.start.x*.18,this.start.y*.18-Math.min(76,innerHeight*.09),1.035),offset:.72},
    {transform:this.transform(0,0,1),offset:1}
   ],duration,0,easing)
   if(generation!==this.generation)return
   await this.target.request('show',{pose:to},900)
   this.element.dataset.handoff='matched'
   await animate(this.element,[{opacity:1,transform:'translate3d(0,0,0)'},{opacity:0,transform:'translate3d(0,0,0)'}],100)
   if(generation===this.generation)this.target.send('release')
  }else{
   await animate(this.viewport,[{transform:this.transform(this.start.x,this.start.y,this.start.scale)},{transform:this.transform(this.start.x,this.start.y-innerHeight*.75,this.start.scale*2.1)}],duration,0,easing)
  }
 }
 private transform(x:number,y:number,scale:number){return `translate3d(${x}px,${y}px,0) scale(${scale})`}
 cancel(){
  ++this.generation;this.inUse=false;this.target?.send('release');this.target?.cancel();this.target=null;this.bridge.cancel();this.bridge.send('idle');this.element.style.opacity='0';this.element.dataset.handoff='idle';this.snapshot=null;this.from=null
  Object.assign(this.viewport.style,{left:'0px',top:'0px',width:'480px',height:'360px',transform:'none'})
 }
 dispose(){this.cancel();this.element.remove()}
}
