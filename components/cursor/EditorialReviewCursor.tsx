'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './editorial-review-cursor.css'

export function EditorialReviewCursor({ section }: { section: RefObject<HTMLElement> }) {
  const cursor = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    const node = cursor.current, area = section.current
    if (!node || !area) return
    const media = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    let position: { x:number; y:number } | null = null
    let frame = 0
    let pressed = false
    const number = node.querySelector<HTMLElement>('[data-review-number]')!
    const face = node.querySelector<HTMLElement>('.editorial-pointer__face')!
    let pulse: Animation | undefined
    const hide = () => { node.dataset.visible='false'; area.classList.remove('editorial-pointer-active'); pressed=false }
    const update = () => {
      frame=0
      if (!media.matches || !position || document.hidden || document.querySelector('.loading-screen')) return hide()
      const hit = document.elementFromPoint(position.x,position.y)
      if (!hit || !area.contains(hit)) return hide()
      area.classList.add('editorial-pointer-active')
      const button = hit.closest('button')
      const name = button?.getAttribute('aria-label') || ''
      node.dataset.mode = button ? /previous/i.test(name) ? 'previous' : /next/i.test(name) ? 'next' : 'number' : hit.closest('blockquote,h2,p') ? 'read' : 'quote'
      number.textContent = name.match(/\d+/)?.[0]?.padStart(2,'0') || ''
      node.dataset.visible='true'
      node.style.transform=`translate3d(${position.x}px,${position.y}px,0)`
    }
    const queue = () => { if (!frame) frame=requestAnimationFrame(update) }
    const move = (event:PointerEvent) => {
      if (event.pointerType !== 'mouse') { position=null; hide(); return }
      position={x:event.clientX,y:event.clientY};queue()
    }
    const down = (event:PointerEvent) => { if(event.button===0 && node.dataset.visible==='true'){pressed=true;node.dataset.pressed='true'} }
    const up = () => {
      node.dataset.pressed='false'
      if(pressed && media.matches){pulse?.cancel();pulse=face.animate([{transform:'scale(.86)'},{transform:'scale(1.08)',offset:.7},{transform:'scale(1)'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'})}
      pressed=false;queue()
    }
    const leave = () => {position=null;hide()}
    document.addEventListener('pointermove',move,{passive:true})
    document.addEventListener('pointerdown',down,{passive:true})
    document.addEventListener('pointerup',up,{passive:true})
    document.addEventListener('scroll',queue,{passive:true,capture:true})
    document.addEventListener('keydown',leave)
    document.addEventListener('pointercancel',leave)
    document.documentElement.addEventListener('pointerleave',leave)
    window.addEventListener('blur',leave)
    media.addEventListener('change',leave)
    return ()=>{
      hide();cancelAnimationFrame(frame);pulse?.cancel()
      document.removeEventListener('pointermove',move);document.removeEventListener('pointerdown',down);document.removeEventListener('pointerup',up)
      document.removeEventListener('scroll',queue,true);document.removeEventListener('keydown',leave);document.removeEventListener('pointercancel',leave)
      document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);media.removeEventListener('change',leave)
    }
  },[mounted,section])
  if(!mounted)return null
  return createPortal(<div ref={cursor} className="editorial-pointer" data-visible="false" aria-hidden="true"><div className="editorial-pointer__face"><span className="editorial-pointer__quote"><SiteText id="74edb7ae2a0a" value={"“"} source="components/cursor/EditorialReviewCursor.tsx"/></span><ChevronLeft className="editorial-pointer__previous" size={19}/><ChevronRight className="editorial-pointer__next" size={19}/><span className="editorial-pointer__number" data-review-number=""/></div></div>,document.body)
}
