"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { FiTarget, FiLayout, FiCode, FiSmartphone, FiPenTool, FiPlay, FiArrowRight, FiCheck } from 'react-icons/fi'
import { motion, useReducedMotion } from 'motion/react'
import { usePathname } from 'next/navigation'
import './floating-nav.css'

const items=[{label:'Home',href:'/'},{label:'Our Story',href:'/our-story'},{label:'Why Us',href:'/why-us'},{label:'Work',href:'/work'},{label:'Programmes',href:'#programmes'},{label:'Let’s connect',href:'/contact'}]
const programmes=[{label:'Branding',slug:'branding'},{label:'UI/UX Design',slug:'ui-ux-design'},{label:'Web Design / Development',slug:'web-design-development'},{label:'App Design / Development',slug:'app-design-development'},{label:'Logo Design',slug:'logo-design'},{label:'Graphic & Motion Design',slug:'graphic-motion-design'}]
const programmeIcons=[FiTarget,FiLayout,FiCode,FiSmartphone,FiPenTool,FiPlay]
export function FloatingNav() {
 const pathname=usePathname()
 const reducedMotion=useReducedMotion()
 const [viewportWidth,setViewportWidth]=useState(1200)
 useEffect(()=>{const update=()=>setViewportWidth(window.innerWidth);update();window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update)},[])
 const root=useRef<HTMLDivElement>(null)
 const toggle=useRef<HTMLButtonElement>(null)
 const timer=useRef<ReturnType<typeof setTimeout>>()
 const programmeTimer=useRef<ReturnType<typeof setTimeout>>()
 const [open,setOpen]=useState(false)
 const [programmesOpen,setProgrammesOpen]=useState(false)
 const [pinned,setPinned]=useState(false)
 const [instant,setInstant]=useState(false)
 const noMotion=instant || reducedMotion
 const transition=noMotion?{duration:0}:{type:'spring' as const,duration:.28,bounce:0}
 const menuTransition=noMotion?{duration:0}:{height:transition,opacity:{duration:open?.16:.1,delay:open?.04:0,ease:[.23,1,.32,1]}}
 const directoryWidth=Math.min(560,viewportWidth*.94)-28
 const active=items.find(item=>item.href===pathname || (item.href!=='/' && pathname.startsWith(item.href+'/')))
 const label=active?.label || (pathname.startsWith('/services/') ? 'Programmes' : 'Explore')
 const close=()=>{setOpen(false);setPinned(false);setProgrammesOpen(false)}
 useEffect(()=>{setOpen(false);setPinned(false);setProgrammesOpen(false)},[pathname])
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(programmeTimer.current)},[])
 useEffect(()=>{
  if(!open) return
  const outside=(event:PointerEvent)=>{if(event.target instanceof Node && !root.current?.contains(event.target)) close()}
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setInstant(true);close();toggle.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 const hover=()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;clearTimeout(timer.current);setInstant(false);setOpen(true)}
 return <div className="v2-nav" ref={root} data-open={open || undefined} data-programmes={programmesOpen || undefined} data-instant={instant || undefined} onKeyDownCapture={()=>setInstant(true)} onPointerEnter={hover} onPointerLeave={event=>{if(event.pointerType==='touch')return;clearTimeout(programmeTimer.current);clearTimeout(timer.current);timer.current=setTimeout(close,140)}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))close()}}>
  <motion.div className="v2-nav__shell" initial={false} animate={{width:open?Math.min(programmesOpen?560:380,viewportWidth*(programmesOpen?.94:.9)):viewportWidth<768?150:160}} transition={transition}><span className="v2-nav__sheen" aria-hidden="true"/>
   <button type="button" className="v2-nav__toggle" ref={toggle} aria-expanded={open} aria-controls="v2-site-menu" aria-label={`${open?'Close':'Open'} navigation: ${label}`} onClick={event=>{setInstant(event.detail===0);if(open&&!pinned){setPinned(true);return}setPinned(!pinned);setOpen(!pinned)}} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setInstant(true);setOpen(true);requestAnimationFrame(()=>root.current?.querySelector<HTMLAnchorElement>('nav a')?.focus())}}}><span><SiteText id="f58abeceb1fd" value={label} source="components/layout/FloatingNav.tsx"/></span><i aria-hidden="true"/></button>
   <motion.nav initial={false} animate={{height:open?'auto':0,opacity:open?1:0}} transition={menuTransition} style={{pointerEvents:open?'auto':'none'}} className="v2-nav__menu" id="v2-site-menu" aria-label="Main navigation" aria-hidden={!open}><div className="v2-nav__viewport">
    <ul className="v2-nav__primary">{items.map((item,index)=><li key={item.href} className={item.href==='/contact'?'v2-nav__cta':item.href==='#programmes'?'v2-nav__programmes':undefined}>
     {item.href==='#programmes'?<>
      <button type="button" className="v2-nav__programmes-toggle" aria-expanded={programmesOpen} aria-controls="v2-programmes" tabIndex={open?0:-1} onPointerEnter={()=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches){setInstant(false);programmeTimer.current=setTimeout(()=>setProgrammesOpen(true),120)}}} onPointerLeave={()=>clearTimeout(programmeTimer.current)} onClick={event=>{clearTimeout(programmeTimer.current);setInstant(event.detail===0);setProgrammesOpen(value=>event.detail>0&&matchMedia('(hover:hover) and (pointer:fine)').matches?true:!value)}}><span><SiteText id="38f8bfe52199" value={"Programmes"} source="components/layout/FloatingNav.tsx"/></span><span className="v2-nav__expand" aria-hidden="true"><SiteText id="4cc8bcc909aa" value={"+"} source="components/layout/FloatingNav.tsx"/></span></button>
      <motion.div initial={false} animate={{height:programmesOpen?'auto':0,opacity:programmesOpen?1:0}} transition={noMotion?{duration:0}:{height:transition,opacity:{duration:programmesOpen?.18:.1,delay:programmesOpen?.06:0}}} style={{pointerEvents:programmesOpen?'auto':'none'}} className="v2-nav__directory" id="v2-programmes" role="region" aria-labelledby="v2-programmes-heading" aria-hidden={!programmesOpen}><div style={{width:directoryWidth}}>
       <h2 className="v2-nav__directory-heading" id="v2-programmes-heading"><SiteText id="995f6c4e99fb" value={"Find your next direction "} source="components/layout/FloatingNav.tsx"/><span><SiteText id="3b15b0fea1d6" value={"06 disciplines"} source="components/layout/FloatingNav.tsx"/></span></h2>
       <ul aria-label="Programme pages">{programmes.map((programme,index)=><motion.li initial={false} animate={{opacity:programmesOpen?1:0,transform:programmesOpen?'translateY(0px)':'translateY(6px)'}} transition={noMotion?{duration:0}:{duration:.2,ease:[.23,1,.32,1],delay:programmesOpen?index*.018:0}} key={programme.slug}><SiteElement cmsInstance={programme.slug} component={Link} cmsId="171f6a2f2af7" cmsSource="components/layout/FloatingNav.tsx" href={'/services/'+programme.slug} aria-label={`Explore ${programme.label} programme`} tabIndex={open&&programmesOpen?0:-1} aria-current={pathname==='/services/'+programme.slug?'page':undefined} onClick={close}><span className="v2-nav__service-mark" data-mark={index} aria-hidden="true">{(() => { const Icon=programmeIcons[index]; return <Icon size={24} strokeWidth={1.5}/> })()}</span><span><SiteText id="e88160f2943c" value={programme.label} source="components/layout/FloatingNav.tsx"/></span><span className="v2-nav__service-arrow" aria-hidden="true">{pathname==='/services/'+programme.slug?<FiCheck size={17}/>:<FiArrowRight size={16}/>}</span></SiteElement></motion.li>)}</ul>
      </div></motion.div>
     </>:<SiteElement cmsInstance={item.href} component={Link} cmsId="96794e9157c8" cmsSource="components/layout/FloatingNav.tsx" href={item.href} tabIndex={open?0:-1} aria-current={active?.href===item.href?'page':undefined} onClick={close}><span><SiteText id="ce4dfbbf946b" value={item.label} source="components/layout/FloatingNav.tsx"/></span><small aria-hidden="true"><SiteText id="e5b221583c1d" value={"0"} source="components/layout/FloatingNav.tsx"/>{index+1}</small></SiteElement>}
    </li>)}</ul>
   </div></motion.nav>
  </motion.div>
 </div>
}
