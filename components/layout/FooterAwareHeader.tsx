'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

export function FooterAwareHeader({children}:{children:ReactNode}) {
 const pathname=usePathname()
 const [hidden,setHidden]=useState(false)

 useEffect(()=>{
  const footer=document.querySelector('#footer.footer-garden')
  const content=document.querySelector('main')
  if(!footer||!content){setHidden(false);return}
  let pending=0
  const measure=()=>{
   pending=0
   const bounds=footer.getBoundingClientRect()
   const edge=Math.max(bounds.top,content.getBoundingClientRect().bottom,0)
   const visible=Math.min(bounds.bottom,innerHeight)-edge
   const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2
   setHidden(visible>0&&(edge<=72||atBottom))
  }
  const schedule=()=>{if(!pending)pending=requestAnimationFrame(measure)}
  const observer=new ResizeObserver(schedule)
  observer.observe(footer)
  observer.observe(content)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  measure()
  return()=>{
   cancelAnimationFrame(pending)
   observer.disconnect()
   window.removeEventListener('scroll',schedule)
   window.removeEventListener('resize',schedule)
  }
 },[pathname])

 return hidden?null:<header>{children}</header>
}
