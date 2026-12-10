'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Code2, Fingerprint, Grid2X2, Image, Mail, PenTool, Play, Plus, Scan, Smartphone, Sparkles, Workflow } from 'lucide-react'
import type { ServiceSlug } from './service-data'
import './service-cursor.css'

const signatures = {
  branding: Fingerprint,
  'ui-ux-design': Grid2X2,
  'web-design-development': Code2,
  'app-design-development': Smartphone,
  'logo-design': PenTool,
  'graphic-motion-design': Play,
}
const vocabulary: Record<ServiceSlug, string[]> = {
  branding: ['Shape an identity', 'Build the language', 'Identity in motion', 'Look closer', 'Make it matter', 'Connected thinking', 'Behind the brand', 'Your next chapter'],
  'ui-ux-design': ['Follow the flow', 'Map the experience', 'From flow to screen', 'Inspect the interface', 'Less friction', 'People first', 'Explore the thinking', 'Design your experience'],
  'web-design-development': ['Made for the web', 'Under the hood', 'Across every screen', 'Inspect the details', 'Built to perform', 'Design meets code', 'Read the source', 'Build your website'],
  'app-design-development': ['An everyday interaction', 'Connect the screens', 'From tap to task', 'Explore the product', 'Useful by design', 'One product team', 'Product thinking', 'Build your app'],
  'logo-design': ['Find your mark', 'Shape the idea', 'A mark in context', 'Examine the form', 'Small mark. Big meaning.', 'Made with intention', 'Design notes', 'Make your mark'],
  'graphic-motion-design': ['Set it in motion', 'Compose the message', 'Frame by frame', 'Explore the frames', 'Make an impression', 'Ideas in sync', 'Behind the frames', 'Make something move'],
}
const sections = ['hero', 'capabilities', 'showcase', 'studies', 'benefits', 'why', 'resources', 'closing'] as const
const tools = [Sparkles, Workflow, Scan, Image, Check, Fingerprint, Plus, Mail]

// Each craft has a different physical response; these animate a separate wrapper
// so section shape transitions and pointer positioning never fight over transform.
const clickMotion: Record<ServiceSlug, Keyframe[]> = {
  branding: [{ transform:'scale(.82) rotate(-8deg)' }, { transform:'scale(1.12) rotate(4deg)', offset:.65 }, { transform:'scale(1) rotate(0deg)' }],
  'ui-ux-design': [{ transform:'scale(.86)' }, { transform:'scale(1.06)', offset:.7 }, { transform:'scale(1)' }],
  'web-design-development': [{ transform:'scaleX(.78)' }, { transform:'scaleX(1.15)', offset:.6 }, { transform:'scaleX(1)' }],
  'app-design-development': [{ transform:'scale(.88) translateY(3px)' }, { transform:'scale(1.04) translateY(-3px)', offset:.65 }, { transform:'scale(1) translateY(0)' }],
  'logo-design': [{ transform:'rotate(-16deg) scale(.88)' }, { transform:'rotate(9deg) scale(1.07)', offset:.65 }, { transform:'rotate(0) scale(1)' }],
  'graphic-motion-design': [{ transform:'translateX(-5px) skewX(-12deg) scale(.9)' }, { transform:'translateX(6px) skewX(8deg) scale(1.05)', offset:.6 }, { transform:'translateX(0) skewX(0) scale(1)' }],
}

/** One service-scoped layer. Pointer movement does not render React or run an idle loop. */
export function ServiceCursor({ service }: { service: ServiceSlug }) {
  const layer = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const cursor = layer.current
    const page = document.querySelector<HTMLElement>(`.brand-page[data-service="${service}"]`)
    if (!cursor || !page) return
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let active: Element | null = null
    let pointer: { x: number; y: number } | null = null
    let frame = 0
    let pressed = false
    const follow = cursor.querySelector<HTMLElement>('.service-pointer__follow')!
    let followAnimation: Animation | undefined
    let followX = 0, followY = 0
    let followReady = false
    const animations = new Set<Animation>()
    const response = cursor.querySelector<HTMLElement>('.service-pointer__response')!
    const burst = cursor.querySelector<HTMLElement>('.service-pointer__burst')!
    const animate = (element: HTMLElement, frames: Keyframe[], duration: number) => {
      element.getAnimations().forEach(animation => animation.cancel())
      const animation = element.animate(frames, { duration, easing:'cubic-bezier(.23,1,.32,1)' })
      animations.add(animation)
      animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation))
    }
    const label = cursor.querySelector<HTMLElement>('[data-service-cursor-label]')!
    const hide = () => {
      cursor.dataset.visible = 'false'
      followReady = false
      followAnimation?.cancel()
      cursor.dataset.pressed = 'false'
      pressed = false
      active?.classList.remove('service-pointer-active')
      active = null
    }
    const update = () => {
      frame = 0
      if (!pointer || !media.matches || document.hidden || document.querySelector('.loading-screen')) return hide()
      const hit = document.elementFromPoint(pointer.x, pointer.y)
      if (!hit || hit.closest('input,textarea,select,[contenteditable="true"],iframe,[role="dialog"]')) return hide()
      const section = hit.closest('[data-service-cursor-section]') || hit.closest('#footer')
      if (!section || (!page.contains(section) && section.id !== 'footer')) return hide()
      if (active !== section) {
        active?.classList.remove('service-pointer-active')
        section.classList.add('service-pointer-active')
        active = section
        animate(response, [{ opacity:.45, transform:'scale(.92)' }, { opacity:1, transform:'scale(1)' }], 180)
      }
      const mode = section.id === 'footer' ? 'closing' : section.getAttribute('data-service-cursor-section') || 'hero'
      const index = sections.indexOf(mode as typeof sections[number])
      const action = hit.closest('a,button,summary,[role="tab"]')
      const disabled = action?.matches(':disabled,[aria-disabled="true"]')
      const textTarget = hit.closest('h1,h2,h3,h4,p,li,blockquote,.brand-eyebrow,.brand-study__caption,strong')
      // Text elements can span a full column; only their rendered text fragments count.
      let overText = false
      if (textTarget && !action) {
        const walker = document.createTreeWalker(textTarget, NodeFilter.SHOW_TEXT)
        const range = document.createRange()
        let node: Node | null
        while ((node = walker.nextNode())) {
          if (!node.textContent?.trim()) continue
          range.selectNodeContents(node)
          if (Array.from(range.getClientRects()).some(rect => pointer!.x >= rect.left && pointer!.x <= rect.right && pointer!.y >= rect.top && pointer!.y <= rect.bottom)) { overText = true; break }
        }
      }
      cursor.dataset.text = overText ? 'true' : 'false'
      const card = (overText || action) ? hit.closest('.brand-study,.brand-mini,.brand-cap-card,.brand-benefits__grid article,.brand-resource-grid article') : null
      cursor.dataset.hover = (action && !disabled) || card ? 'true' : 'false'
      cursor.dataset.card = card ? 'true' : 'false'
      let text = vocabulary[service][Math.max(0, index)]
      let intent = 'explore'
      if (card) text = card.querySelector('h3')?.textContent?.trim() || text
      if (action && !disabled) {
        const name = action.getAttribute('aria-label') || action.textContent?.trim() || ''
        intent = action.matches('summary') ? 'answer' : action.matches('a') ? 'link' : 'select'
        text = action.matches('summary') ? (action.closest('details')?.open ? 'Close answer' : 'Read answer')
          : /previous/i.test(name) ? 'Previous' : /next/i.test(name) ? 'Next'
          : /replay/i.test(name) ? 'Replay' : name
        if (/previous/i.test(name)) intent = 'previous'
        if (/next/i.test(name)) intent = 'next'
      }
      cursor.dataset.section = mode
      cursor.dataset.intent = disabled ? 'disabled' : intent
      cursor.dataset.visible = 'true'
      cursor.dataset.expanded = action?.closest('details')?.open ? 'true' : 'false'
      if (label.textContent !== text) label.textContent = text.slice(0, 36)
      cursor.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`
      // Follow only the decorative outline. The central icon stays pixel-accurate.
      const previousX = followReady ? followX : pointer.x, previousY = followReady ? followY : pointer.y
      followReady = true
      followX = pointer.x; followY = pointer.y
      followAnimation?.cancel()
      followAnimation = follow.animate([
        { transform:`translate(${previousX - followX}px,${previousY - followY}px) scale(.92)` },
        { transform:'translate(0,0) scale(1)' },
      ], { duration:180, easing:'cubic-bezier(.23,1,.32,1)' })
      // Keep the caption on screen when the pointer reaches the right edge.
      cursor.dataset.flip = pointer.x > window.innerWidth - 245 ? 'true' : 'false'
      cursor.dataset.lift = pointer.y > window.innerHeight - 90 ? 'true' : 'false'
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(update) }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') { pointer = null; hide(); return }
      pointer = { x: event.clientX, y: event.clientY }
      queue()
    }
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType !== 'mouse' || cursor.dataset.visible !== 'true' || cursor.dataset.intent === 'disabled') return
      pressed = true
      cursor.dataset.pressed = 'true'
    }
    const up = () => {
      cursor.dataset.pressed = 'false'
      if (pressed && media.matches) {
        animate(response, clickMotion[service], service === 'graphic-motion-design' ? 180 : 220)
        const angular = service === 'logo-design' || service === 'ui-ux-design'
        animate(burst, [{ opacity:.8, transform:`scale(.65) rotate(${angular ? -15 : 0}deg)` }, { opacity:0, transform:`scale(1.35) rotate(${angular ? 15 : 0}deg)` }], 220)
      }
      pressed = false
      queue()
    }
    const leave = () => { pointer = null; hide() }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('pointercancel', leave)
    document.addEventListener('keydown', leave)
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('scroll', queue, { passive: true, capture: true })
    window.addEventListener('blur', leave)
    media.addEventListener('change', leave)
    return () => {
      cancelAnimationFrame(frame); followAnimation?.cancel(); hide()
      animations.forEach(animation => animation.cancel()); animations.clear()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', leave)
      document.removeEventListener('keydown', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('scroll', queue, true)
      window.removeEventListener('blur', leave)
      media.removeEventListener('change', leave)
    }
  }, [service, mounted])

  if (!mounted) return null
  const Signature = signatures[service]
  return createPortal(<div ref={layer} className="service-pointer" data-service={service} data-visible="false" aria-hidden="true">
    <span className="service-pointer__text-lens" />
    <span className="service-pointer__precision" />
    <span className="service-pointer__follow" />
    <div className="service-pointer__response">
    <span className="service-pointer__burst" />
    <div className="service-pointer__badge">
      <span className="service-pointer__signature"><Signature size={20} strokeWidth={1.6} /></span>
      <span className="service-pointer__section-tools">{sections.map((name, i) => { const Tool = tools[i]; return <Tool key={name} data-tool={name} size={8} strokeWidth={1.8} /> })}</span>
      <span className="service-pointer__intent"><ArrowUpRight data-action="link" size={18}/><ChevronLeft data-action="previous" size={18}/><ChevronRight data-action="next" size={18}/><Plus data-action="answer" size={18}/></span>
      <span className="service-pointer__corners" />
    </div>
    </div>
    <span className="service-pointer__label" data-service-cursor-label="" />
  </div>, document.body)
}
