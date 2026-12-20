'use client'
import { useEffect,useLayoutEffect,useRef } from 'react'
import { usePathname,useRouter } from 'next/navigation'
import { useSiteScene } from '@/components/studio/SiteContent'
import { WORK_CASES } from '@/lib/work-cases'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { EASE_OUT } from '@/lib/motion'
import { TransitionMark } from './TransitionMark'
import { createWrittenTitle } from '@/lib/transition-writing'
import './page-transitions.css'
type Flight={from:string;resolve:()=>void;cancel:()=>void}
const out=`cubic-bezier(${EASE_OUT.join(',')})`,inOut='cubic-bezier(0.45,0,0.2,1)'
const pageNames:Record<string,string>={'/':'Home','/our-story':'Our Story','/about':'Our Story','/why-us':'Why Us','/work':'Our Works','/contact':'Let’s Connect','/pricing':'Pricing','/services/graphic-motion-design':'Graphic & Motion Design'}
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
  let disposed=false,warmMark:TransitionMark|null=reduced.matches?null:new TransitionMark()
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
   const label=destinationName(url.pathname),{title:name,strokes}=createWrittenTitle(label)
   const header=document.createElement('div');header.className='route-curtain__masthead'
   const studio=document.createElement('span');studio.textContent='NEUVO HAUS / IN TRANSITION'
   const next=document.createElement('span');next.textContent='A new perspective.';header.append(studio,next)
   const footer=document.createElement('div');footer.className='route-curtain__folio'
   const folio=document.createElement('span');folio.textContent='Strategy. Design. Feeling.'
   const destination=document.createElement('span');destination.textContent=`→ ${label}`;footer.append(folio,destination)
   center.append(name);sheet.append(header,markSlot,center,footer);root.append(underlay,sheet);document.body.append(root)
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
    const top=target?target.getBoundingClientRect().top+window.scrollY:0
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
   if(flight.current||disposed)return
   const source=anchor.querySelector('img')
   if(!source)return
   const art=source.closest<HTMLElement>('.exhibit-art,.category-art,.featured-project,.work-tile,.case-study__next')||source
   const rect=art.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   let resolveRoute=()=>{},ended=false
   const ready=new Promise<void>(resolve=>{resolveRoute=resolve})
   const root=document.createElement('div');root.className='project-flight';root.setAttribute('aria-hidden','true')
   const veil=document.createElement('div');veil.className='project-flight__veil'
   const panel=document.createElement('div');panel.className='project-flight__art'
   const image=document.createElement('img');image.src=source.currentSrc||source.src;image.alt='';panel.append(image)
   const surface=getComputedStyle(art).backgroundColor
   panel.style.backgroundColor=surface==='#250B0E00'?'var(--neuvo-paper)':surface
   Object.assign(panel.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:getComputedStyle(art).borderRadius})
   root.append(veil,panel);document.body.append(root)
   const animations=new Set<Animation>()
   const lock=(value:boolean)=>window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:value}))
   const cleanup=()=>{if(ended)return;ended=true;clearTimeout(watchdog);animations.forEach(animation=>animation.cancel());resolveRoute();root.remove();lock(false);if(flight.current===current)flight.current=null}
   const current:Flight={from:route.current,resolve:resolveRoute,cancel:cleanup};flight.current=current;lock(true)
   const animate=(element:Element,frames:Keyframe[],duration:number)=>{const animation=element.animate(frames,{duration,easing:inOut,fill:'forwards'});animations.add(animation);return animation.finished}
   const frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
   const watchdog=setTimeout(()=>{cleanup();if(!disposed&&location.pathname!==url.pathname)location.assign(url.href)},12000)
   router.prefetch(url.pathname)
   void(async()=>{try{
    void animate(veil,[{opacity:0},{opacity:1}],180).catch(()=>{})
    const expanded={left:innerWidth*.04,top:innerHeight*.08,width:innerWidth*.92,height:innerHeight*.84}
    await animate(panel,[{transform:'translate3d(0,0,0) scale(1,1)'},{transform:`translate3d(${expanded.left-rect.left}px,${expanded.top-rect.top}px,0) scale(${expanded.width/rect.width},${expanded.height/rect.height})`}],360)
    if(ended)return
    router.push(url.pathname+url.search+url.hash,{scroll:false});await ready;if(ended)return
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:0}));window.scrollTo({top:0,behavior:'instant'})
    await frame();await frame();if(ended)return
    const landing=document.querySelector<HTMLElement>('[data-project-landing="true"]')
    const destination=landing?.getBoundingClientRect()
    root.dataset.phase='landing'
    if(destination&&destination.width&&destination.height){
     await animate(panel,[{transform:`translate3d(${expanded.left-rect.left}px,${expanded.top-rect.top}px,0) scale(${expanded.width/rect.width},${expanded.height/rect.height})`},{transform:`translate3d(${destination.left-rect.left}px,${destination.top-rect.top}px,0) scale(${destination.width/rect.width},${destination.height/rect.height})`}],420)
    }
    if(ended)return
    await Promise.all([animate(veil,[{opacity:1},{opacity:0}],160),animate(panel,[{opacity:1},{opacity:0}],160)])
    cleanup()
    const heading=document.querySelector<HTMLElement>('.case-study h1');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true})}
   }catch{cleanup()}})()
  }
  const onClick=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.detail===0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reduced.matches)return
   const anchor=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null
   if(!anchor||anchor.hasAttribute('download')||anchor.hasAttribute('data-no-transition')||(anchor.target&&anchor.target!=='_self'))return
   const url=new URL(anchor.href)
   if(url.origin!==location.origin||url.pathname===location.pathname||url.pathname.startsWith('/admin')||url.pathname.startsWith('/api/')||/\.(pdf|mp4|webm|png|jpe?g|svg|glb|zip)$/i.test(url.pathname))return
   const project=/^\/work\/(?!category(?:\/|$))[^/]+\/?$/.test(url.pathname)&&anchor.hasAttribute('data-project-expand')&&anchor.querySelector('img')
   event.preventDefault();if(!flight.current){if(project)beginProject(url,anchor);else begin(url)}
  }
  const history=()=>{if(location.pathname!==route.current&&!flight.current&&!reduced.matches)begin(new URL(location.href),true)}
  const interrupt=(event:KeyboardEvent)=>{if(!flight.current)return;if(event.key==='Escape')flight.current.cancel();else if(['Tab','PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(event.key))event.preventDefault()}
  const resized=()=>flight.current?.cancel()
  const motionChange=()=>{if(reduced.matches){flight.current?.cancel();warmMark?.dispose();warmMark=null}}
  document.addEventListener('click',onClick,true);document.addEventListener('keydown',interrupt,true);window.addEventListener('popstate',history);window.addEventListener('resize',resized);reduced.addEventListener('change',motionChange)
  return()=>{disposed=true;flight.current?.cancel();warmMark?.dispose();document.removeEventListener('click',onClick,true);document.removeEventListener('keydown',interrupt,true);window.removeEventListener('popstate',history);window.removeEventListener('resize',resized);reduced.removeEventListener('change',motionChange)}
 },[router])
 return null
}
