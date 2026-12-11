'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './contact-cursor.css'

export function ContactCursor({ variant = 'contact' }: { variant?: 'contact' | 'why-us' | 'work' }) {
  const layer = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => {
    const cursor = layer.current
    const page = document.querySelector(variant === 'why-us' ? '.ys-page' : variant === 'work' ? '.work-gallery--programmes' : '.contact-page--renewed')
    if (!cursor || !page) return
    const fine = matchMedia('(hover:hover) and (pointer:fine)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let pointer: { x: number; y: number } | null = null
    let active: Element | null = null
    let frame = 0, pressed = false
    const face = cursor.querySelector<HTMLElement>('.contact-pointer__face')!
    const burst = cursor.querySelector<HTMLElement>('.contact-pointer__burst')!
    const animations = new Set<Animation>()
    const animate = (target: HTMLElement, frames: Keyframe[], duration: number) => {
      if (reduced.matches) return
      target.getAnimations().forEach(animation => animation.cancel())
      const animation = target.animate(frames, { duration, easing: 'cubic-bezier(.23,1,.32,1)' })
      animations.add(animation)
      animation.finished.then(() => animations.delete(animation), () => animations.delete(animation))
    }
    const hide = () => {
      cursor.dataset.visible = 'false'; cursor.dataset.pressed = 'false'; pressed = false
      active?.classList.remove('contact-pointer-active'); active = null
    }
    const update = () => {
      frame = 0
      if (!pointer || !fine.matches || document.hidden || document.querySelector('.loading-screen')) return hide()
      const hit = document.elementFromPoint(pointer.x, pointer.y)
      if (!hit || hit.closest('iframe,.v2-nav,.site-talk-link,[role="dialog"]')) return hide()
      const section = hit.closest('section,.ribbon') || hit.closest('#footer') || (page.contains(hit) ? page : null)
      if (!section || (!page.contains(section) && section.id !== 'footer')) return hide()
      const mode = section.id === 'footer' || section.matches('.cta') ? 'closing'
        : variant === 'work' ? section.id === 'branding' ? 'brand' : section.id === 'ui-ux-design' ? 'interface' : section.id === 'web-design-development' ? 'code' : section.id === 'app-design-development' ? 'app' : section.id === 'logo-design' ? 'mark' : 'hero'
        : variant === 'why-us' ? section.id === 'approach' ? 'approach' : section.id === 'capabilities' ? 'capabilities' : section.id === 'works' ? 'works' : section.id === 'faq' ? 'faq' : section.matches('.ribbon') ? 'ribbon' : 'hero'
        : section.id === 'message' ? 'message' : section.id === 'schedule' ? 'schedule' : section.id === 'faq' ? 'faq' : 'hero'
      if (active !== section) {
        active?.classList.remove('contact-pointer-active'); section.classList.add('contact-pointer-active'); active = section
        animate(face, [{ opacity: .4, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)' }], 200)
      }
      const action = hit.closest('a,button,summary,[role="button"],[role="tab"]')
      cursor.dataset.section = mode
      cursor.dataset.hover = String(!!action && !action.matches(':disabled,[aria-disabled=true]'))
      cursor.dataset.field = String(!!hit.closest('input,textarea,[contenteditable=true]'))
      cursor.dataset.project = String(!!hit.closest('[data-project-expand]'))
      const model = hit.closest('[data-logo-interaction]')
      cursor.dataset.model = String(!!model)
      cursor.dataset.dragging = String(model?.getAttribute('data-dragging') === 'true')
      cursor.dataset.visible = 'true'
      cursor.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') { pointer = null; hide(); return }
      pointer = { x: event.clientX, y: event.clientY }; queue()
    }
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || cursor.dataset.visible !== 'true') return
      pressed = true; cursor.dataset.pressed = 'true'
      queue()
      animate(burst, [{ transform: 'scale(.6)', opacity: .85 }, { transform: 'scale(1.9)', opacity: 0 }], 380)
    }
    const up = () => {
      cursor.dataset.pressed = 'false'
      if (pressed) animate(face, [{ transform: 'scale(.82)' }, { transform: 'scale(1.12)', offset: .65 }, { transform: 'scale(1)' }], 240)
      pressed = false; queue()
    }
    const leave = () => { pointer = null; hide() }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', move, { passive: true })
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('scroll', queue, { passive: true, capture: true })
    document.addEventListener('keydown', leave)
    document.addEventListener('pointercancel', leave)
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', leave)
    window.addEventListener('blur', leave)
    fine.addEventListener('change', leave)
    return () => {
      hide(); cancelAnimationFrame(frame); animations.forEach(animation => animation.cancel())
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerover', move)
      document.removeEventListener('pointerdown', down); document.removeEventListener('pointerup', up)
      document.removeEventListener('scroll', queue, true); document.removeEventListener('keydown', leave)
      document.removeEventListener('pointercancel', leave); document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', leave); window.removeEventListener('blur', leave); fine.removeEventListener('change', leave)
    }
  }, [mounted, variant])
  if (!mounted) return null
  return createPortal(<div ref={layer} className="contact-pointer" data-variant={variant} data-visible="false" aria-hidden="true">
    <div className="contact-pointer__face">
      <svg className="contact-pointer__glyph" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        <g data-shape="hero"><path d="M20 3 36 20 20 37 4 20Z" /><path d="M20 3v5M36 20h-5M20 37v-5M4 20h5" /></g>
        <g data-shape="message"><rect x="3" y="7" width="34" height="26" rx="5" /><path className="contact-pointer__flap" d="m4 9 16 12L36 9" /></g>
        <g data-shape="schedule"><circle cx="20" cy="20" r="16" /><path className="contact-pointer__hands" d="M20 9v11l7 4" /><path d="M20 4v2M36 20h-2M20 36v-2M4 20h2" /></g>
        <g data-shape="faq"><path d="M7 5h26a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H15L6 38v-7a4 4 0 0 1-3-4V9a4 4 0 0 1 4-4Z" /><path className="contact-pointer__question" d="M16 13a4 4 0 1 1 7 3c-2 1-3 2-3 4" /></g>
        <g data-shape="closing"><circle cx="20" cy="20" r="16" /><path d="M12 28 28 12M19 12h9v9" /></g>
        <g data-shape="model"><path d="M8 14a14 14 0 0 1 24 0M8 14V7M8 14h7M32 26a14 14 0 0 1-24 0M32 26v7M32 26h-7" /></g>
        <g data-shape="approach"><path d="M5 13V5h8M27 5h8v8M35 27v8h-8M13 35H5v-8" /><path className="contact-pointer__orbit" d="M20 8v5M32 20h-5M20 32v-5M8 20h5" /></g>
        <g data-shape="capabilities"><path className="contact-pointer__layers" d="m20 4 16 9-16 9-16-9Zm-16 16 16 9 16-9M4 27l16 9 16-9" /></g>
        <g data-shape="works"><path className="contact-pointer__brackets" d="M13 5H5v30h8M27 5h8v30h-8" /><path className="contact-pointer__slide" d="m12 25 16-10m-7-1 7 1-1 7" /></g>
        <g data-shape="ribbon"><path className="contact-pointer__orbit" d="M20 3v9M20 28v9M3 20h9M28 20h9M8 8l6 6M26 26l6 6M8 32l6-6M26 14l6-6" /></g>
        <g data-shape="brand"><circle className="contact-pointer__orbit" cx="20" cy="20" r="15" strokeDasharray="20 5" /><circle cx="20" cy="20" r="9" /></g>
        <g data-shape="interface"><rect x="5" y="5" width="30" height="30" rx="5" /><path className="contact-pointer__layers" d="M5 14h30M15 14v21" /></g>
        <g data-shape="code"><path className="contact-pointer__brackets" d="m12 10-9 10 9 10m16-20 9 10-9 10" /><path d="m24 6-8 28" /></g>
        <g data-shape="app"><rect x="9" y="2" width="22" height="36" rx="5" /><path className="contact-pointer__slide" d="M16 7h8M17 33h6" /></g>
        <g data-shape="mark"><path className="contact-pointer__question" d="m20 3 15 23-15 11L5 26ZM20 3v12" /><circle cx="20" cy="20" r="5" /></g>
      </svg>
      <span className="contact-pointer__precision" /><span className="contact-pointer__caret" />
    </div>
    <div className="contact-pointer__burst" />
    <span className="contact-pointer__model-label" />
  </div>, document.body)
}
