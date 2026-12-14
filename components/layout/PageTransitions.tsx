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
const pageNames:Record<string,string>={'/':'Home','/our-story':'Our Story','/about':'Our Story','/why-us':'Why Us','/work':'Work','/contact':'Let’s Connect','/pricing':'Pricing','/services/graphic-motion-design':'Graphic & Motion Design'}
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
   const root=document.createElement('div');root.className='route-curtain';root.dataset.phase='cover';root.setAttribute('aria-hidden','true')
   const underlay=document.createElement('div');underlay.className='route-curtain__underlay'
   const sheet=document.createElement('div');sheet.className='route-curtain__sheet'
   const center=document.createElement('div');center.className='route-curtain__content'
   const label=destinationName(url.pathname),{title:name,strokes}=createWrittenTitle(label)
   const header=document.createElement('div');header.className='route-curtain__masthead'
   const studio=document.createElement('span');studio.textContent='NEUVO HAUS / IN TRANSITION'
   const next=document.createElement('span');next.textContent='A new perspective.';header.append(studio,next)
   const footer=document.createElement('div');footer.className='route-curtain__folio'
   const folio=document.createElement('span');folio.textContent='Strategy. Design. Feeling.'
   const destination=document.createElement('span');destination.textContent=`→ ${label}`;footer.append(folio,destination)
   center.append(name);sheet.append(header,center,footer);root.append(underlay,sheet);document.body.append(root)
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
    const hasMark=await mark.prepare(settings.current,hero);alive()
    if(hasMark)await animate(mark.element,[{opacity:0,transform:'translate3d(0,18px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],180);alive()
    root.dataset.phase='name'
    await Promise.all(strokes.map(stroke=>animate(stroke.element,[{visibility:'visible',strokeDashoffset:'1'},{visibility:'visible',strokeDashoffset:'0'}],stroke.duration,stroke.at,'linear')));alive()
    await animate(center,[{opacity:1},{opacity:1}],60);alive()
    root.dataset.phase='reveal'
    await animate(center,[{opacity:1,transform:'translate3d(0,0,0)'},{opacity:0,transform:'translate3d(0,-24px,0)'}],100);alive()
    const programme=url.pathname.startsWith('/services/')
    if(programme){await mark.expand(animate,inOut);alive()}
    await Promise.all([
     programme?animate(mark.element,[{opacity:1},{opacity:0}],220,60):mark.dock(animate,inOut),
     animate(sheet,[{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-105%,0)'}],programme?440:720,0,inOut),
     animate(underlay,[{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,-105%,0)'}],programme?440:720,35,inOut)
    ]);alive();cleanup()
    if(!history){moveToDestination();const heading=document.querySelector<HTMLElement>('main h1,main h2');if(heading){const old=heading.getAttribute('tabindex');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});heading.addEventListener('blur',()=>{if(old===null)heading.removeAttribute('tabindex');else heading.setAttribute('tabindex',old)},{once:true})}}
   }catch{cleanup()}})()
  }
  const onClick=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.detail===0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||reduced.matches)return
   const anchor=event.target instanceof Element?event.target.closest<HTMLAnchorElement>('a[href]'):null
   if(!anchor||anchor.hasAttribute('download')||anchor.hasAttribute('data-no-transition')||(anchor.target&&anchor.target!=='_self'))return
   const url=new URL(anchor.href)
   if(url.origin!==location.origin||url.pathname===location.pathname||url.pathname.startsWith('/admin')||url.pathname.startsWith('/api/')||/\.(pdf|mp4|webm|png|jpe?g|svg|glb|zip)$/i.test(url.pathname))return
   event.preventDefault();if(!flight.current)begin(url)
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
