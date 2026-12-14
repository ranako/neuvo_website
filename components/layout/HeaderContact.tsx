"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight } from 'lucide-react'

export function HeaderContact() {
 const pathname = usePathname()
 const point = useRef({ x: 0, y: 0 })
 const cursor = useRef<HTMLSpanElement>(null)
 const [hovered, setHovered] = useState(false)
 return <>
  <SiteElement component={Link} cmsId="8be8702c5f51" cmsSource="components/layout/HeaderContact.tsx" className="site-talk-link" data-custom-cursor={hovered || undefined} href={pathname === '/contact' ? '#message' : '/contact'}
   onPointerEnter={(event:React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return
    point.current = { x: event.clientX, y: event.clientY }
    setHovered(true)
   }}
   onPointerMove={(event:React.PointerEvent<HTMLAnchorElement>) => { if (cursor.current) cursor.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)` }}
   onPointerLeave={() => setHovered(false)} onBlur={() => setHovered(false)}
   onPointerDown={() => { if(cursor.current) cursor.current.dataset.pressed='true' }}
   onPointerUp={() => { if(cursor.current) cursor.current.dataset.pressed='false' }}
   onClick={() => setHovered(false)}>
   <SiteText id="84c31e8aeb6e" value={"Let’s talk "} source="components/layout/HeaderContact.tsx"/><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
  </SiteElement>
  {hovered && createPortal(<span ref={cursor} className="site-talk-cursor" style={{transform:`translate3d(${point.current.x}px,${point.current.y}px,0)`}} aria-hidden="true"><span><ArrowUpRight size={19} strokeWidth={1.5}/></span></span>, document.body)}
 </>
}
