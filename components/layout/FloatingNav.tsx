"use client"

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import './floating-nav.css'

const items=[{label:'Home',href:'/'},{label:'Our Story',href:'/our-story'},{label:'Why Us',href:'/why-us'},{label:'Work',href:'/work'},{label:'Let’s connect',href:'/contact'}]
export function FloatingNav() {
 const pathname=usePathname()
 const root=useRef<HTMLDivElement>(null)
 const toggle=useRef<HTMLButtonElement>(null)
 const timer=useRef<ReturnType<typeof setTimeout>>()
 const [open,setOpen]=useState(false)
 const [pinned,setPinned]=useState(false)
 const [instant,setInstant]=useState(false)
 const active=items.find(item=>item.href===pathname || (item.href!=='/' && pathname.startsWith(item.href+'/')))
 const label=active?.label || (pathname.startsWith('/services/') ? 'Services' : 'Explore')
 const close=()=>{setOpen(false);setPinned(false)}
 useEffect(()=>{setOpen(false);setPinned(false)},[pathname])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 useEffect(()=>{
  if(!open) return
  const outside=(event:PointerEvent)=>{if(event.target instanceof Node && !root.current?.contains(event.target)) close()}
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setInstant(true);close();toggle.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 const hover=()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;clearTimeout(timer.current);setInstant(false);setOpen(true)}
 return <div className="v2-nav" ref={root} data-open={open || undefined} data-instant={instant || undefined} onPointerEnter={hover} onPointerLeave={()=>{if(pinned || root.current?.contains(document.activeElement))return;timer.current=setTimeout(()=>setOpen(false),250)}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))close()}}>
  <div className="v2-nav__shell"><span className="v2-nav__sheen" aria-hidden="true"/>
   <button className="v2-nav__toggle" ref={toggle} aria-expanded={open} aria-controls="v2-site-menu" aria-label={`${open?'Close':'Open'} navigation: ${label}`} onClick={event=>{setInstant(event.detail===0);if(open&&!pinned){setPinned(true);return}setPinned(!pinned);setOpen(!pinned)}} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setInstant(true);setOpen(true);requestAnimationFrame(()=>root.current?.querySelector<HTMLAnchorElement>('nav a')?.focus())}}}><span>{label}</span><i aria-hidden="true"/></button>
   <nav className="v2-nav__menu" id="v2-site-menu" aria-label="Main navigation" aria-hidden={!open}><div><ul>{items.map((item,index)=><li key={item.href} className={item.href==='/contact'?'v2-nav__cta':undefined} style={{transitionDelay:open&&!instant?`${index*35+70}ms`:'0ms'}}><Link href={item.href} tabIndex={open?0:-1} aria-current={active?.href===item.href?'page':undefined} onClick={close}><span>{item.label}</span><small>0{index+1}</small></Link></li>)}</ul></div></nav>
  </div>
 </div>
}
