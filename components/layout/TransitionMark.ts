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
  // On a slow first visit the scene can take longer than 6.5 s to answer; keep asking, or it draws the hidden emblem every frame until the first click.
  const park=()=>{if(!this.inUse)this.bridge.send('idle')}
  void this.bridge.request('ping',{},6500).then(park).catch(()=>this.bridge.request('ping',{},30000).then(park)).catch(()=>{})
 }
 async prepare(scene:StudioDocument['scene'],destination:HTMLIFrameElement|null,slot:HTMLElement){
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
   this.from={...snapshot.pose,rotation:[-.14,-.32,-.08]}
   await this.bridge.request('configure',{snapshot,pose:this.from,settings:scene},3500)
   if(generation!==this.generation)return false
   const {bounds:model}=await this.bridge.request('capture',{freeze:false})
   if(generation!==this.generation)return false
   const area=slot.getBoundingClientRect()
   const scale=Math.min(.68,area.width/Math.max(1,model.width),area.height/Math.max(1,model.height))
   this.start={x:area.left+area.width/2-bounds.left-(model.x+model.width/2)*scale,y:area.top+area.height/2-bounds.top-(model.y+model.height/2)*scale,scale}
   this.viewport.style.transform=this.transform(this.start.x,this.start.y,scale)
   this.element.dataset.handoff='ready';return true
  }catch{this.cancel();return false}
 }
 async expand(animate:Motion,easing:string,reveal:(delay:number)=>Promise<unknown>){
  if(!this.from)return
  const generation=this.generation
  const measured=await this.bridge.request('capture',{freeze:false})
  if(generation!==this.generation)return
  const source=this.viewport.getBoundingClientRect()
  const width=this.element.clientWidth,height=this.element.clientHeight
  const model=measured.bounds
  const scale=Math.max(width/Math.max(1,model.width),height/Math.max(1,model.height))*1.65
  const sourceWidth=source.width/this.start.scale,sourceHeight=source.height/this.start.scale
  const from={left:source.left,top:source.top,width:source.width,height:source.height}
  const to={
   left:width/2-(model.x+model.width/2)*scale,
   top:height/2-(model.y+model.height/2)*scale,
   width:sourceWidth*scale,height:sourceHeight*scale,
  }
  this.element.dataset.handoff='expanding'
  Object.assign(this.viewport.style,{left:'0px',top:'0px',width:`${width}px`,height:`${height}px`,transform:'none'})
  const duration=980
  await this.bridge.request('zoom',{from,to,duration})
  if(generation!==this.generation)return
  await Promise.all([
   animate(this.element,[{opacity:1},{opacity:0}],440,540,easing),
   reveal(540),
  ])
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
