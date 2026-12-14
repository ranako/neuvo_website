export type ScenePose={position:number[];rotation:number[];scale:number[]}
export type SceneSnapshot={
 pose:ScenePose
 camera:{position:number[];quaternion:number[];fov:number;aspect:number;near:number;far:number}
 bounds:{x:number;y:number;width:number;height:number}
 material:{color:string;roughness:number;metalness:number;environment:number;exposure:number}
 contact:boolean
 lights:{spot:number[];directional:boolean}
 settings:Record<string,unknown>
}

/** Same-origin, source-checked messages; retries also cover a loading iframe. */
export class SceneBridge{
 private pending=new Set<()=>void>()
 constructor(readonly frame:HTMLIFrameElement){}
 request<T=SceneSnapshot>(action:string,payload:Record<string,unknown>={},timeout=2200):Promise<T>{
  return new Promise((resolve,reject)=>{
   const id=crypto.randomUUID()
   const cancel=()=>{clean();reject(new Error('Scene handoff cancelled'))}
   const receive=(event:MessageEvent)=>{
    if(event.origin!==location.origin||event.source!==this.frame.contentWindow||event.data?.type!=='neuvo-handoff-reply'||event.data.id!==id||event.data.pending)return
    clean();if(event.data.error)reject(new Error(event.data.error));else resolve(event.data.snapshot as T)
   }
   const post=()=>this.frame.contentWindow?.postMessage({type:'neuvo-handoff',action,id,...payload},location.origin)
   const interval=setInterval(post,100)
   const timer=setTimeout(()=>{clean();reject(new Error('Scene handoff unavailable'))},timeout)
   const clean=()=>{clearInterval(interval);clearTimeout(timer);window.removeEventListener('message',receive);this.pending.delete(cancel)}
   this.pending.add(cancel);window.addEventListener('message',receive);post()
  })
 }
 send(action:string,payload:Record<string,unknown>={}){this.frame.contentWindow?.postMessage({type:'neuvo-handoff',action,...payload},location.origin)}
 cancel(){for(const cancel of [...this.pending])cancel()}
}
