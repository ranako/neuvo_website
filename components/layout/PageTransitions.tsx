'use client'
import { useEffect,useLayoutEffect,useRef } from 'react'
import { usePathname,useRouter } from 'next/navigation'
import { useSiteScene } from '@/components/studio/SiteContent'
import { WORK_CASES } from '@/lib/work-cases'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { EASE_OUT } from '@/lib/motion'
import { TransitionMark } from './TransitionMark'
import { whenCalm } from '@/lib/idle'
import { useAppStore } from '@/lib/store'
import './page-transitions.css'
// Loaded on demand: the glyph data is too large to ship with every page.
let writing:Promise<typeof import('@/lib/transition-writing')>|null=null
const loadWriting=()=>writing??=import('@/lib/transition-writing').catch(error=>{writing=null;throw error})
type Flight={from:string;resolve:()=>void;cancel:()=>void}
const out=`cubic-bezier(${EASE_OUT.join(',')})`,inOut='cubic-bezier(0.45,0,0.2,1)'
const pageNames:Record<string,string>={'/':'Home','/our-story':'Our Story','/about':'Our Story','/why-us':'Why Us','/work':'Our Works','/contact':'Let’s Connect','/services/graphic-motion-design':'Graphic & Motion Design'}
function destinationName(path:string){
 if(pageNames[path])return pageNames[path]
 const programme=WORK_PROGRAMMES.find(item=>path===`/services/${item.id}`||path===`/work/category/${item.id}`)
 return programme?.title||WORK_CASES.find(item=>path===`/work/${item.slug}`)?.title||path.split('/').filter(Boolean).pop()?.replace(/-/g,' ')||'Home'
}
export function PageTransitions(){
 const pathname=usePathname(),router=useRouter(),scene=useSiteScene()
 const route=useRef(pathname),settings=useRef(scene),flight=useRef<Flight|null>(null)
 settings.current=scene
 useLayoutEffect(()=>{route.current=pathname;if(flight.current&&pathname!==flight.current.from)flight.current.resolve()},[pathname])
 useEffect(()=>{
  if(window.parent!==window&&new URLSearchParams(location.search).has('studio-preview'))return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  // The emblem's scene boots in one ~0.6 s task that cannot be split, so it stays at load, where it cannot interrupt a scroll.
  let disposed=false,warmMark:TransitionMark|null=reduced.matches?null:new TransitionMark()
  // The 348 KB handwriting data is only needed on the first click: load it after the intro, in a pause
  // between scroll gestures, or as soon as a link is pointed at or focused.
  const warm=()=>{if(!disposed)void loadWriting().catch(()=>{})}
  const warmup=new AbortController()
  const whenLoaded=()=>{if(document.readyState==='complete')void whenCalm(warmup.signal).then(()=>{if(!warmup.signal.aborted)warm()});else window.addEventListener('load',whenLoaded,{once:true,signal:warmup.signal})}
  if(!useAppStore.getState().isLoading)whenLoaded()
  else{const stop=useAppStore.subscribe(state=>{if(state.isLoading)return;stop();whenLoaded()});warmup.signal.addEventListener('abort',stop)}
  const intent=(event:Event)=>{const anchor=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null;if(anchor&&anchor.origin===location.origin)warm()}
  document.addEventListener('pointerover',intent,{passive:true,signal:warmup.signal});document.addEventListener('focusin',intent,{signal:warmup.signal})
  function begin(url:URL,history=false){
   if(flight.current||disposed||reduced.matches)return
   const mark=warmMark??(warmMark=new TransitionMark()),animations=new Set<Animation>()
   let ended=false,resolveRoute=()=>{}
   const ready=new Promise<void>(resolve=>{resolveRoute=resolve})
   const root=document.createElement('div');root.className='route-curtain';root.dataset.phase='cover';if(url.pathname==='/work')root.dataset.destination='work';root.setAttribute('aria-hidden','true')
   const underlay=document.createElement('div');underlay.className='route-curtain__underlay'
   const sheet=document.createElement('div');sheet.className='route-curtain__sheet'
   const center=document.createElement('div');center.className='route-curtain__content'
   const markSlot=document.createElement('div');markSlot.className='route-curtain__mark-slot'
   const label=destinationName(url.pathname)
   // The title stays invisible until its strokes animate, so it can join the curtain once the data is in.
   const written=loadWriting().then(({createWrittenTitle})=>{const result=createWrittenTitle(label);center.append(result.title);return result}).catch(()=>({strokes:[] as {element:SVGElement;at:number;duration:number}[]}))
   const header=document.createElement('div');header.className='route-curtain__masthead'
   const studio=document.createElement('span');studio.textContent='NEUVO HAUS / IN TRANSITION'
   const next=document.createElement('span');next.textContent='A new perspective.';header.append(studio,next)
   const footer=document.createElement('div');footer.className='route-curtain__folio'
   const folio=document.createElement('span');folio.textContent='Strategy. Design. Feeling.'
   const destination=document.createElement('span');destination.textContent=`→ ${label}`;footer.append(folio,destination)
   sheet.append(header,markSlot,center,footer);root.append(underlay,sheet);document.body.append(root)
   const announcement=document.createElement('span');announcement.className='sr-only';announcement.setAttribute('role','status');announcement.textContent=`Opening ${label}`;document.body.append(announcement)
   const scrollLock=(locked:boolean)=>window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:locked}))
   const stopScroll=(event:Event)=>event.preventDefault()
   root.addEventListener('wheel',stopScroll,{passive:false});root.addEventListener('touchmove',stopScroll,{passive:false})
   const cleanup=()=>{if(ended)return;ended=true;clearTimeout(watchdog);animations.forEach(animation=>animation.cancel());mark.cancel();resolveRoute();root.remove();announcement.remove();scrollLock(false);if(flight.current===current)flight.current=null}
   const current:Flight={from:route.current,resolve:resolveRoute,cancel:cleanup};flight.current=current;scrollLock(true)
   const animate=(element:Element,frames:Keyframe[],duration:number,delay=0,easing=out)=>{const animation=element.animate(frames,{duration,delay,easing,fill:'forwards'});animations.add(animation);return animation.finished}
   const frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
   const alive=()=>{if(ended||disposed)throw new Error('Transition cancelled')}
   const moveToDestination=()=>{
    if(history)return
    let target:HTMLElement|null=null;try{target=url.hash?document.getElementById(decodeURIComponent(url.hash.slice(1))):null}catch{}
    const margin=target?parseFloat(getComputedStyle(target).scrollMarginTop)||0:0
    const top=target?Math.max(0,target.getBoundingClientRect().top+window.scrollY-margin):0
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:top}));window.scrollTo({top,left:0,behavior:'instant'})
   }
   router.prefetch(url.pathname)
   const watchdog=setTimeout(()=>{cleanup();if(!disposed&&location.pathname!==url.pathname)location.assign(url.href)},12000)
   void(async()=>{try{
    void animate(underlay,[{transform:'translate3d(0,105%,0)'},{transform:'translate3d(0,0,0)'}],240,0,inOut).catch(()=>{})
    await animate(sheet,[{transform:'translate3d(0,105%,0)'},{transform:'translate3d(0,0,0)'}],260,20,inOut);alive()
    root.dataset.phase='logo'
    if(!history)router.push(url.pathname+url.search+url.hash,{scroll:false})

    await ready;alive();await frame();await frame();alive();moveToDestination();await frame()
    const hero=Array.from(document.querySelectorAll<HTMLIFrameElement>('main iframe[src*="/hero-scene/"]')).find(element=>{const rect=element.getBoundingClientRect();return rect.width>0&&rect.height>0&&rect.top<innerHeight*.8&&rect.bottom>innerHeight*.2})||null
    const hasMark=await mark.prepare(settings.current,hero,markSlot);alive()
    if(hasMark)await animate(mark.element,[{opacity:0,transform:'translate3d(0,-8px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],180);alive()
    const {strokes}=await written;alive()
    root.dataset.phase='name'
    await Promise.all(strokes.map(stroke=>animate(stroke.element,[{visibility:'visible',strokeDashoffset:'1'},{visibility:'visible',strokeDashoffset:'0'}],stroke.duration,stroke.at,'linear')));alive()
    await animate(center,[{opacity:1},{opacity:1}],60);alive()
    root.dataset.phase='reveal'
    await animate(center,[{opacity:1},{opacity:0}],100);alive()
    const programme=url.pathname.startsWith('/services/')
    const liftCurtain=(duration:number,delay=0)=>Promise.all([
     animate(sheet,[{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-105%,0)'}],duration,delay,inOut),
     animate(underlay,[{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-105%,0)'}],duration,delay+35,inOut)
    ])
    if(programme&&hasMark){
     await mark.expand(animate,inOut,delay=>liftCurtain(440,delay)).catch(()=>{alive();mark.cancel();return liftCurtain(440)})
    }
    else await Promise.all([mark.dock(animate,inOut),liftCurtain(720)])
    alive();cleanup()
    if(!history){moveToDestination();const heading=document.querySelector<HTMLElement>('main h1,main h2');if(heading){const old=heading.getAttribute('tabindex');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});heading.addEventListener('blur',()=>{if(old===null)heading.removeAttribute('tabindex');else heading.setAttribute('tabindex',old)},{once:true})}}
   }catch{cleanup()}})()
  }
  function beginProject(url:URL,anchor:HTMLAnchorElement){
   const source=anchor.querySelector('img')
   if(!source?.naturalWidth)return false
   const art=source.closest<HTMLElement>('.exhibit-art,.category-art,.featured-project,.work-art,.case-study__next-art')??source
   const rect=art.getBoundingClientRect()
   const windowRect=art.closest('.exhibit-window,.selected-work__window')?.getBoundingClientRect()
   const left=Math.max(0,rect.left,windowRect?.left??0),top=Math.max(0,rect.top,windowRect?.top??0)
   const width=Math.min(innerWidth,rect.right,windowRect?.right??innerWidth)-left
   const height=Math.min(innerHeight,rect.bottom,windowRect?.bottom??innerHeight)-top
   if(width<1||height<1)return false

   const pixels=(x:number,y:number,w:number,h:number)=>({left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px`})
   const artStyle=getComputedStyle(art),sourceStyle=getComputedStyle(source)
   const start={...pixels(left,top,width,height),borderRadius:artStyle.borderRadius}
   const fullscreen={...pixels(0,0,innerWidth,innerHeight),borderRadius:'0px'}
   const fullCrop={...pixels(0,0,innerWidth,innerHeight),objectPosition:sourceStyle.objectPosition}
   const imageRect=source.getBoundingClientRect()
   const crop={...pixels(imageRect.left-left,imageRect.top-top,imageRect.width,imageRect.height),objectPosition:sourceStyle.objectPosition}
   const panel=document.createElement('div');panel.className='project-flight__art'
   Object.assign(panel.style,start,{backgroundColor:artStyle.backgroundColor})
   const image=document.createElement('img');image.alt='';image.src=source.currentSrc||source.src
   Object.assign(image.style,crop)
   panel.append(image)
   let resolveRoute=()=>{},ended=false
   const ready=new Promise<void>(resolve=>{resolveRoute=resolve})
   const root=document.createElement('div');root.className='project-flight';root.setAttribute('aria-hidden','true')
   root.append(panel);document.body.append(root)
   const animations=new Set<Animation>()
   const lock=(value:boolean)=>window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:value}))
   const stopScroll=(event:Event)=>event.preventDefault()
   root.addEventListener('wheel',stopScroll,{passive:false});root.addEventListener('touchmove',stopScroll,{passive:false})
   const cleanup=()=>{if(ended)return;ended=true;clearTimeout(watchdog);animations.forEach(animation=>animation.cancel());resolveRoute();root.remove();lock(false);if(flight.current===current)flight.current=null}
   const current:Flight={from:route.current,resolve:resolveRoute,cancel:cleanup};flight.current=current;lock(true)
   const animate=(element:Element,frames:Keyframe[],duration:number,easing=out)=>{const animation=element.animate(frames,{duration,easing,fill:'forwards'});animations.add(animation);return animation.finished}
   const watchdog=setTimeout(()=>{cleanup();if(!disposed&&location.pathname!==url.pathname)location.assign(url.href)},12000)
   void(async()=>{try{
    router.prefetch(url.pathname+url.search)
    root.dataset.phase='expanding'
    await Promise.all([
     animate(panel,[start,fullscreen],460,inOut),
     animate(image,[crop,fullCrop],460,inOut),
    ])
    if(ended)return
    // Commit the route behind the fully expanded artwork.
    root.dataset.phase='covered'
    router.push(url.pathname+url.search+url.hash,{scroll:false});await ready;if(ended)return
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:0}));window.scrollTo({top:0,behavior:'instant'})
    const landing=document.querySelector<HTMLElement>('[data-project-landing="true"]')
    const target=landing?.getBoundingClientRect()
    if(landing&&target&&target.width>0&&target.top<innerHeight){
     const targetImage=landing.querySelector('img')
     root.dataset.phase='landing'
     // Match the real cover crop and reveal it beneath the travelling image.
     const decoded=targetImage?.decode().catch(()=>{})
     await Promise.all([
      animate(panel,[fullscreen,{...pixels(target.left,target.top,target.width,target.height),borderRadius:getComputedStyle(landing).borderRadius}],520,inOut),
      animate(image,[fullCrop,{...pixels(0,0,target.width,target.height),objectPosition:targetImage?getComputedStyle(targetImage).objectPosition:'center'}],520,inOut),
      animate(landing,[{opacity:0,offset:0},{opacity:0,offset:.8},{opacity:1,offset:1}],520,'linear'),
      decoded&&Promise.race([decoded,new Promise(resolve=>setTimeout(resolve,640))]),
     ])
    }
    if(ended)return
    await animate(panel,[{opacity:1},{opacity:0}],110)
    cleanup()
    const heading=document.querySelector<HTMLElement>('.case-study h1');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true})}
   }catch{cleanup()}})()
   return true
  }
  const onClick=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.detail===0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reduced.matches)return
   const anchor=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null
   if(!anchor||anchor.hasAttribute('download')||anchor.hasAttribute('data-no-transition')||(anchor.target&&anchor.target!=='_self'))return
   const url=new URL(anchor.href)
   if(url.origin!==location.origin||url.pathname===location.pathname||url.pathname.startsWith('/admin')||url.pathname.startsWith('/api/')||/\.(pdf|mp4|webm|png|jpe?g|svg|glb|zip)$/i.test(url.pathname))return
   if(flight.current){event.preventDefault();return}
   const project=/^\/work\/(?!category(?:\/|$))[^/]+\/?$/.test(url.pathname)&&anchor.hasAttribute('data-project-expand')
   if(project&&!beginProject(url,anchor))return
   event.preventDefault();if(!project)begin(url)
  }
  const history=()=>{if(location.pathname!==route.current&&!flight.current&&!reduced.matches)begin(new URL(location.href),true)}
  const interrupt=(event:KeyboardEvent)=>{if(!flight.current)return;if(event.key==='Escape')flight.current.cancel();else if(['Tab','PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(event.key))event.preventDefault()}
  const resized=()=>flight.current?.cancel()
  const motionChange=()=>{if(reduced.matches){flight.current?.cancel();warmMark?.dispose();warmMark=null}}
  document.addEventListener('click',onClick,true);document.addEventListener('keydown',interrupt,true);window.addEventListener('popstate',history);window.addEventListener('resize',resized);reduced.addEventListener('change',motionChange)
  return()=>{disposed=true;warmup.abort();flight.current?.cancel();warmMark?.dispose();document.removeEventListener('click',onClick,true);document.removeEventListener('keydown',interrupt,true);window.removeEventListener('popstate',history);window.removeEventListener('resize',resized);reduced.removeEventListener('change',motionChange)}
 },[router])
 return null
}
