'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { useLayoutEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ContactCursor } from './ContactCursor'

export function ContactPageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(root.current, { y: 28, scale: .975 }, { y: 0, scale: 1, duration: .75, ease: 'power3.out', clearProps: 'transform' })
      gsap.from('.contact-hero__content > *', { y: 24, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform' })
      gsap.from('.contact-hero__directory a', { y: 18, opacity: 0, duration: .55, delay: .25, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' })
      root.current?.querySelectorAll<HTMLElement>('.contact-sections > section').forEach(section => {
        const heading = section.querySelector('header, .contact-socials__intro')
        if (heading) gsap.from(heading, { y: 28, duration: .65, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 88%', once: true }, clearProps: 'transform' })
      })
    }, root)
    return () => media.revert()
  }, [])
  return <div ref={root} className="contact-arrival">{children}<ContactCursor /></div>
}

export function ContactHeroMark() {
  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const element = root.current!
    const hero = element.closest('section')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const hit = element.querySelector<HTMLButtonElement>('[data-logo-interaction]')!
    const pose = { entrance: reduced.matches ? 1 : 0, scroll: 0, yaw: 0, pitch: 0, twist: 0, hover: 0, pulse: 0, cursorX: 0, cursorY: 0 }
    const send = () => frame.current?.contentWindow?.postMessage({ type: 'neuvo-contact-pose', turn: -.32 + pose.scroll * .55 + (1 - pose.entrance) * .7 + pose.yaw + pose.twist + pose.cursorX, tilt: -.12 + pose.scroll * .18 + pose.pitch + pose.hover * .08 + pose.cursorY, roll: -.1 + pose.scroll * .12 - pose.pulse * .08, spread: reduced.matches ? 0 : (1 - pose.entrance) * .55 + pose.pulse * .25, light: .3 + pose.scroll * .5 + pose.hover * .12, reduced: reduced.matches, dragging: !!drag }, location.origin)
    let drag: { id: number; x: number; y: number; yaw: number; pitch: number; moved: boolean; touch: boolean } | null = null
    let ignoreClick = false
    let spin: gsap.core.Tween | undefined
    let hoverTween: gsap.core.Tween | undefined
    let pulse: gsap.core.Timeline | undefined
    const followX = gsap.quickTo(pose, 'cursorX', { duration: .5, ease: 'power3.out', onUpdate: send })
    const followY = gsap.quickTo(pose, 'cursorY', { duration: .5, ease: 'power3.out', onUpdate: send })
    const follow = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== 'mouse' || drag) return
      const bounds = hero.getBoundingClientRect()
      if (event.clientY < bounds.top || event.clientY > bounds.bottom) { followX(0); followY(0); return }
      followX(gsap.utils.clamp(-1, 1, event.clientX / innerWidth * 2 - 1) * .28)
      followY(gsap.utils.clamp(-1, 1, (event.clientY - bounds.top) / bounds.height * 2 - 1) * .18)
    }
    const resetFollow = () => { followX(0); followY(0) }
    const hover = (value: number) => {
      hoverTween?.kill()
      if (reduced.matches) { pose.hover = 0; send(); return }
      hoverTween = gsap.to(pose, { hover: value, duration: .35, ease: 'power3.out', onUpdate: send })
    }
    const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') hover(1) }
    const leave = () => hover(0)
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return
      spin?.kill(); ignoreClick = false
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw: pose.yaw, pitch: pose.pitch, moved: false, touch: event.pointerType !== 'mouse' }
      hit.setPointerCapture(event.pointerId)
      hit.dataset.dragging = 'true'
      send()
    }
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true
      pose.yaw = drag.yaw + dx * .009
      pose.pitch = gsap.utils.clamp(-.6, .6, drag.pitch + (drag.touch ? 0 : dy * .006))
      send()
    }
    const finish = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      ignoreClick = drag.moved || event.type === 'pointercancel'
      drag = null; hit.dataset.dragging = 'false'
      if (hit.hasPointerCapture(event.pointerId)) hit.releasePointerCapture(event.pointerId)
      send()
    }
    const click = (event: MouseEvent) => {
      if (ignoreClick) { ignoreClick = false; event.preventDefault(); return }
      spin?.kill(); pulse?.kill()
      if (reduced.matches || event.detail === 0) { pose.twist += Math.PI / 2; pose.pulse = 0; send(); return }
      spin = gsap.to(pose, { twist: pose.twist + Math.PI * 2, duration: 1.15, ease: 'power2.inOut', onUpdate: send })
      pulse = gsap.timeline().to(pose, { pulse: 1, duration: .16, ease: 'power2.out', onUpdate: send }).to(pose, { pulse: 0, duration: .65, ease: 'power3.out', onUpdate: send })
    }
    const key = (event: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(event.key)) return
      event.preventDefault(); spin?.kill(); pulse?.kill(); pose.pulse = 0
      if (event.key === 'Home') { pose.yaw = 0; pose.pitch = 0; pose.twist = 0 }
      else if (event.key === 'ArrowLeft') pose.yaw -= .25
      else if (event.key === 'ArrowRight') pose.yaw += .25
      else pose.pitch = gsap.utils.clamp(-.6, .6, pose.pitch + (event.key === 'ArrowUp' ? -.15 : .15))
      send()
    }
    hit.addEventListener('pointerenter', enter); hit.addEventListener('pointerleave', leave)
    hit.addEventListener('pointerdown', down); hit.addEventListener('pointermove', move)
    hit.addEventListener('pointerup', finish); hit.addEventListener('pointercancel', finish)
    hit.addEventListener('lostpointercapture', finish); hit.addEventListener('click', click); hit.addEventListener('keydown', key)
    window.addEventListener('pointermove', follow)
    document.documentElement.addEventListener('pointerleave', resetFollow)
    let entrance: gsap.core.Timeline | undefined
    const ready = (event: MessageEvent) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow || event.data?.type !== 'neuvo-scene-ready') return
      send()
      visibility()
      if (!reduced.matches) {
        entrance = gsap.timeline()
          .fromTo(element, { scale: .82, y: 40 }, { scale: 1, y: 0, duration: 1, ease: 'back.out(1.15)', clearProps: 'transform' }, 0)
          .to(pose, { entrance: 1, duration: 1.1, ease: 'power3.out', onUpdate: send }, 0)
      }
    }
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(pose, { scroll: 1, ease: 'none', onUpdate: send, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .6 } })
    })
    let visible = true
    const visibility = () => frame.current?.contentWindow?.postMessage({ type: 'neuvo-scene-visible', visible: visible && !document.hidden }, location.origin)
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility() })
    const motionChange = () => {
      if (reduced.matches) { entrance?.kill(); gsap.set(element, { clearProps: 'transform' }); pose.entrance = 1; pose.scroll = 0 }
      if (reduced.matches) { spin?.kill(); hoverTween?.kill(); pulse?.kill(); followX.tween.pause(); followY.tween.pause(); pose.hover = 0; pose.pulse = 0; pose.cursorX = 0; pose.cursorY = 0 }
      send()
    }
    observer.observe(hero)
    window.addEventListener('message', ready)
    document.addEventListener('visibilitychange', visibility)
    reduced.addEventListener('change', motionChange)
    return () => {
      entrance?.kill(); spin?.kill(); hoverTween?.kill(); pulse?.kill(); followX.tween.kill(); followY.tween.kill(); media.revert(); observer.disconnect()
      window.removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', resetFollow)
      hit.removeEventListener('pointerenter', enter); hit.removeEventListener('pointerleave', leave)
      hit.removeEventListener('pointerdown', down); hit.removeEventListener('pointermove', move)
      hit.removeEventListener('pointerup', finish); hit.removeEventListener('pointercancel', finish); hit.removeEventListener('lostpointercapture', finish)
      hit.removeEventListener('click', click); hit.removeEventListener('keydown', key)
      window.removeEventListener('message', ready); document.removeEventListener('visibilitychange', visibility); reduced.removeEventListener('change', motionChange)
    }
  }, [])
  return <div ref={root} className="contact-hero__mark"><div className="contact-hero__mark-light" aria-hidden="true" /><iframe ref={frame} src="/hero-scene/index.html?model-only=1&contact=1" title="Neuvo chrome emblem" tabIndex={-1} aria-hidden="true" /><button type="button" className="contact-hero__mark-control" data-logo-interaction="" aria-label="Rotate the Neuvo 3D logo" aria-describedby="contact-logo-help" /><span className="contact-hero__mark-caption" aria-hidden="true"><SiteText id="23347fa0182c" value={"Click to spin"} source="components/contact/ContactPageMotion.tsx"/></span><span id="contact-logo-help" className="sr-only"><SiteText id="43305dd6702a" value={"Drag to rotate. Use arrow keys to turn the logo, Enter or Space to rotate a quarter turn, and Home to reset. On touch screens, swipe horizontally to rotate."} source="components/contact/ContactPageMotion.tsx"/></span></div>
}
