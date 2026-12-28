'use client'
import {useEffect,type RefObject} from 'react'

const ORBIT_X = 0.21
const ORBIT_Y = 0.27
const LABEL_GAP = 6

/** Animate only the six anchors; entrance and pill hover retain their own transforms. */
export function useSystemOrbit(rootRef:RefObject<HTMLDivElement>,settled:boolean){
 useEffect(()=>{
  const root=rootRef.current;if(!root||!settled)return
  const media=matchMedia('(min-width:1024px) and (prefers-reduced-motion:no-preference)')
  const nodes=Array.from(root.querySelectorAll<HTMLElement>('.system-node[data-tier="core"]'))
  const pills=nodes.map(node=>node.querySelector<HTMLElement>('.system-pill')!)
  let frame=0,last=0,phase=0,elapsed=0,visible=false,hover=false,focused=false,enabled=false,width=0,height=0
  const initial=nodes.map(node=>({x:parseFloat(node.style.getPropertyValue('--nx'))/100-.5,y:parseFloat(node.style.getPropertyValue('--ny'))/100-.5}))
  const turn=Math.PI*2
  const positions=initial.map(({x,y},index)=>({index,angle:Math.atan2(y/ORBIT_Y,x/ORBIT_X),radius:Math.hypot(x/ORBIT_X,y/ORBIT_Y)})).sort((a,b)=>a.angle-b.angle)
  let offsets: number[] = []
  let firstAngle = 0
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0}
  const tick=(time:number)=>{
   frame=0
   if(!enabled||!visible||hover||focused||document.hidden){last=0;return}
   const delta=last?Math.min(time-last,64):0;last=time;elapsed+=delta;phase+=delta/48000*turn
   const t=Math.min(1,elapsed/2400);const blend=t*t*(3-2*t)
   positions.forEach(({index,angle,radius},slot)=>{
    const orbitAngle=angle+(firstAngle+offsets[slot]-angle)*blend+phase
    const orbitRadius=radius+(1-radius)*blend
    const x=Math.cos(orbitAngle)*ORBIT_X*orbitRadius*width
    const y=Math.sin(orbitAngle)*ORBIT_Y*orbitRadius*height
    nodes[index].style.transform=`translate3d(${x}px,${y}px,0)`
   })
   frame=requestAnimationFrame(tick)
  }
  const resume=()=>{if(enabled&&visible&&!hover&&!focused&&!document.hidden&&!frame){last=0;frame=requestAnimationFrame(tick)}}
  const measure = () => {
   if (!enabled) return
   width = root.clientWidth
   height = root.clientHeight
   const bounds = positions.map(({ index }) => ({ width: pills[index].offsetWidth, height: pills[index].offsetHeight }))
   // In ellipse coordinates the required chord clears the corners of the
   // two adjacent labels' combined bounds, regardless of the rotation phase.
   const gaps = bounds.map((pill, slot) => {
    const next = bounds[(slot + 1) % bounds.length]
    const clearanceX = ((pill.width + next.width) / 2 + LABEL_GAP) / (ORBIT_X * width)
    const clearanceY = ((pill.height + next.height) / 2 + LABEL_GAP) / (ORBIT_Y * height)
    return 2 * Math.asin(Math.min(1, Math.hypot(clearanceX, clearanceY) / 2))
   })
   const total = gaps.reduce((sum, gap) => sum + gap, 0)
   const slack = Math.max(0, turn - total) / gaps.length
   const fit = Math.min(1, turn / total)
   let offset = 0
   offsets = gaps.map((gap) => {
    const current = offset
    offset += gap * fit + slack
    return current
   })
   firstAngle = positions.reduce((mean, item, slot) => mean + (item.angle - offsets[slot]) / positions.length, 0)
  }
  const configure=()=>{
   stop();enabled=media.matches;measure()
   if(enabled){
    nodes.forEach((node,index)=>{node.style.transform=`translate3d(${initial[index].x*width}px,${initial[index].y*height}px,0)`})
    elapsed=0;phase=0;root.dataset.orbit='true';resume()
   }else{delete root.dataset.orbit;nodes.forEach(node=>node.style.removeProperty('transform'))}
  }
  const enter=(event:PointerEvent)=>{if((event.target as Element).closest('.system-node[data-tier=core]')){hover=true;stop()}},leave=(event:PointerEvent)=>{if(!(event.relatedTarget instanceof Element&&event.relatedTarget.closest('.system-node[data-tier=core]'))){hover=false;resume()}}
  const focus=()=>{focused=true;stop()},blur=(event:FocusEvent)=>{if(!root.contains(event.relatedTarget as Node)){focused=false;resume()}}
  const visibility=()=>document.hidden?stop():resume()
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume();else stop()},{threshold:0})
  const resize=new ResizeObserver(measure);resize.observe(root);pills.forEach(pill=>resize.observe(pill));observer.observe(root)
  root.addEventListener('pointerover',enter);root.addEventListener('pointerout',leave);root.addEventListener('focusin',focus);root.addEventListener('focusout',blur)
  document.addEventListener('visibilitychange',visibility);media.addEventListener('change',configure);configure()
  return()=>{stop();observer.disconnect();resize.disconnect();root.removeEventListener('pointerover',enter);root.removeEventListener('pointerout',leave);root.removeEventListener('focusin',focus);root.removeEventListener('focusout',blur);document.removeEventListener('visibilitychange',visibility);media.removeEventListener('change',configure);delete root.dataset.orbit;nodes.forEach(node=>node.style.removeProperty('transform'))}
 },[rootRef,settled])
}


/** Park the quiet, informational labels just outside the outer ring, while
 * keeping their full boxes outside every possible position of a moving pill. */
export function useContextPerimeter(rootRef:RefObject<HTMLDivElement>,settled:boolean){
 useEffect(()=>{
  const root=rootRef.current;if(!root||!settled)return
  const media=matchMedia('(min-width:1024px)')
  const nodes=Array.from(root.querySelectorAll<HTMLElement>('.system-node[data-tier="context"]'))
  const angles:Record<string,number>={'context-1':-145,'context-2':-168,'context-3':145,'context-4':125,'context-5':-35,'context-6':-12,'context-7':35,'context-8':55}
  const clear=()=>nodes.forEach(node=>node.style.removeProperty('transform'))
  const measure=()=>{
   if(!media.matches){clear();return}
   const width=root.clientWidth,height=root.clientHeight,cx=width/2,cy=height/2
   const core=Array.from(root.querySelectorAll<HTMLElement>('.system-node[data-tier="core"] .system-pill')).map(node=>node.getBoundingClientRect())
   const halfWidth=Math.max(...core.map(box=>box.width))/2,halfHeight=Math.max(...core.map(box=>box.height))/2
   const orbitX=width*ORBIT_X,orbitY=height*ORBIT_Y,gap=10
   nodes.forEach(node=>{
    const angle=angles[node.dataset.service!]*Math.PI/180
    const box=node.querySelector('.system-pill')!.getBoundingClientRect()
    const ringX=cx+Math.cos(angle)*width*(356/1440),y=cy+Math.sin(angle)*height*(336/700)
    const band=Math.max(0,Math.abs(y-cy)-box.height/2-halfHeight-gap)
    const reach=band<orbitY?orbitX*Math.sqrt(1-Math.pow(band/orbitY,2)):0
    const safeLeft=reach?cx-reach-halfWidth-gap:Infinity
    const safeRight=reach?cx+reach+halfWidth+gap:-Infinity
    const x=node.dataset.side==='brand'?Math.min(ringX-gap,safeLeft)-box.width/2:Math.max(ringX+gap,safeRight)+box.width/2
    const style=getComputedStyle(node)
    node.style.transform=`translate3d(${x-parseFloat(style.left)}px,${y-parseFloat(style.top)}px,0)`
   })
  }
  const resize=new ResizeObserver(measure);resize.observe(root);root.querySelectorAll('.system-pill').forEach(node=>resize.observe(node))
  let alive=true;document.fonts.ready.then(()=>{if(alive)measure()})
  media.addEventListener('change',measure);measure()
  return()=>{alive=false;resize.disconnect();media.removeEventListener('change',measure);clear()}
 },[rootRef,settled])
}
