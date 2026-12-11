'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import './page-transitions.css'

type Transition = { finished: Promise<void>; skipTransition(): void }
type TransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => Transition
}

/** Snapshot the outgoing page while Next renders the destination underneath. */
export function PageTransitions() {
  const pathname = usePathname()
  const router = useRouter()
  const pending = useRef<(() => void) | null>(null)
  const transition = useRef<Transition | null>(null)
  const previous = useRef(pathname)

  useLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    if (pending.current) {
      pending.current()
      pending.current = null
    }
  }, [pathname])

  useEffect(() => {
    const doc = document as TransitionDocument
    let fluid: HTMLDivElement | null = null
    let disposed = false
    let guard: ReturnType<typeof setTimeout> | undefined
    const onClick = (event: MouseEvent) => {
      const projectLink = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-project-expand]') : null
      if (projectLink && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.detail !== 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        event.preventDefault()
        if (fluid) return
        const image=projectLink.querySelector('img')
        const bounds=(projectLink.querySelector('.work-gallery__art') || projectLink).getBoundingClientRect()
        const url=new URL(projectLink.href)
        router.prefetch(url.pathname)
        fluid=document.createElement('div')
        fluid.className='project-expand-transition'
        fluid.style.backgroundImage=`url("${image?.currentSrc || image?.src || ''}")`
        fluid.setAttribute('aria-hidden','true')
        Object.assign(fluid.style,{left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`,borderRadius:'12px'})
        document.body.appendChild(fluid)
        const artwork=fluid
        window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:true}))
        void (async()=>{
          try {
            await artwork.animate([{left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`,borderRadius:'12px'},{left:'0px',top:'0px',width:`${innerWidth}px`,height:`${innerHeight}px`,borderRadius:'0px'}],{duration:650,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished
            if(disposed)return
            await new Promise<void>(resolve=>{pending.current=resolve;guard=setTimeout(()=>{resolve();pending.current=null},3000);router.push(url.pathname+url.search+url.hash)})
            clearTimeout(guard)
            if(disposed)return
            // Reset after Next's scroll restoration so a mobile case study opens at its introduction.
            window.dispatchEvent(new Event('neuvo:scroll-to-top'))
            window.scrollTo({top:0,left:0,behavior:'instant'})
            await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
            const landing=document.querySelector('[data-project-landing]')?.getBoundingClientRect()
            if(landing) await artwork.animate([{left:'0px',top:'0px',width:`${innerWidth}px`,height:`${innerHeight}px`,borderRadius:'0px'},{left:`${landing.left}px`,top:`${landing.top}px`,width:`${landing.width}px`,height:`${landing.height}px`,borderRadius:'24px'}],{duration:650,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished
            await artwork.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).finished
          } catch { /* Navigation can interrupt the artwork transition. */ }
          finally {
            artwork.remove();if(fluid===artwork)fluid=null
            window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:false}))
            if(location.pathname===url.pathname){
              window.dispatchEvent(new Event('neuvo:scroll-to-top'))
              window.scrollTo({top:0,left:0,behavior:'instant'})
            }
          }
        })()
        return
      }
      const workLink = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-fluid-work]') : null
      if (workLink && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        event.preventDefault()
        if (fluid) return
        const bounds = (workLink.querySelector('.hero-v2__cta-icon') || workLink).getBoundingClientRect()
        const url = new URL(workLink.href)
        router.prefetch(url.pathname)
        fluid = document.createElement('div')
        fluid.className = 'fluid-work-transition'
        fluid.setAttribute('aria-hidden', 'true')
        document.body.appendChild(fluid)
        const curtain = fluid
        const x = bounds.left + bounds.width / 2
        const y = bounds.top + bounds.height / 2
        const radius = Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y))
        const from = `circle(${bounds.width/2}px at ${x}px ${y}px)`
        const to = `circle(${radius}px at ${x}px ${y}px)`
        void (async () => {
          try {
            await curtain.animate([{clipPath:from},{clipPath:to}],{duration:650,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'}).finished
            if (disposed) return
            await new Promise<void>(resolve => {
              pending.current=resolve
              guard=setTimeout(()=>{resolve();pending.current=null},3000)
              router.push(url.pathname+url.search+url.hash)
            })
            clearTimeout(guard)
            if (disposed) return
            await curtain.animate([{transform:'translateY(0)',borderRadius:'0 0 0 0'},{transform:'translateY(-100%)',borderRadius:'0 0 35% 35%'}],{duration:550,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).finished
          } catch { /* Navigation or cleanup may interrupt the curtain. */ }
          finally { curtain.remove(); if(fluid===curtain)fluid=null }
        })()
        return
      }
      // Preserve keyboard, new-tab, download, external and in-page navigation.
      if (event.defaultPrevented || event.button !== 0 || event.detail === 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !doc.startViewTransition) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') ||
        (anchor.target && anchor.target !== '_self')) return
      const url = new URL(anchor.href)
      if (url.origin !== location.origin || url.pathname === location.pathname) return

      if (transition.current) {
        transition.current.skipTransition()
        pending.current?.()
        pending.current = null
        // Let Next handle a second click immediately instead of queuing motion.
        return
      }

      event.preventDefault()
      const current = doc.startViewTransition(() => new Promise<void>(resolve => {
        pending.current = resolve
        router.push(url.pathname + url.search + url.hash)
        // Failed or slow navigation must never freeze the current page.
        guard = setTimeout(() => {
          current.skipTransition()
          resolve()
          pending.current = null
        }, 3000)
      }))
      transition.current = current
      void current.finished.catch(() => {}).finally(() => {
        clearTimeout(guard)
        if (transition.current === current) transition.current = null
      })
    }
    document.addEventListener('click', onClick, true)
    return () => {
      disposed=true
      fluid?.getAnimations().forEach(animation=>animation.cancel())
      fluid?.remove()
      document.removeEventListener('click', onClick, true)
      clearTimeout(guard)
      transition.current?.skipTransition()
      pending.current?.()
    }
  }, [router])

  return null
}
