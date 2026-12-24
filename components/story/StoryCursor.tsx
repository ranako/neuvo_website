'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue } from 'motion/react'
import { Plus, Minus, UsersThree, Stack, Planet, PaperPlaneTilt, ArrowUpRight } from '@phosphor-icons/react'

/** One page-scoped pointer layer. Position never enters React state. */
export function StoryCursor() {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let active: Element | null = null
    let shown = false
    let lastPointer: PointerEvent | null = null
    const hide = () => {
      root.dataset.visible = 'false'
      root.dataset.pressed = 'false'
      active?.classList.remove('story-pointer-active')
      active = null
      shown = false
    }
    const move = (event: PointerEvent) => {
      lastPointer = event
      if (!media.matches || event.pointerType !== 'mouse') return hide()
      const hit = document.elementFromPoint(event.clientX, event.clientY)
      const section = hit?.closest('.story-intro,.founder-story,.story-lineup,.story-expertise,.story-faq-contact,.story-faq,#footer')
      if (!section || hit?.closest('.lineup-profile__portrait')) return hide()
      if (active !== section) {
        active?.classList.remove('story-pointer-active')
        active = section
        active.classList.add('story-pointer-active')
      }
      x.set(event.clientX)
      y.set(event.clientY)
      shown = true
      root.dataset.visible = 'true'
      const mode = section.matches('.story-intro') ? 'hero' : section.matches('.founder-story,.story-lineup') ? 'founders' : section.matches('.story-expertise') ? 'expertise' : section.matches('.story-faq-contact') ? 'contact' : section.id === 'footer' ? 'footer' : 'faq'
      root.dataset.section = mode
      const action = hit?.closest('a,button,summary')
      const expanded = !!action?.closest('details')?.hasAttribute('open')
      const card = hit?.closest('.story-expertise-card')
      const portrait = hit?.closest('figure')
      const social = hit?.closest('.founder-social-placeholder')
      root.dataset.social = social ? 'true' : 'false'
      const textTarget = hit?.closest('h1,h2,h3,p,li,strong,blockquote')
      let overText = false
      if (textTarget && !action) {
        const walker = document.createTreeWalker(textTarget, NodeFilter.SHOW_TEXT)
        const range = document.createRange()
        let node: Node | null
        while ((node = walker.nextNode())) {
          if (!node.textContent?.trim()) continue
          range.selectNodeContents(node)
          if (Array.from(range.getClientRects()).some(rect => event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom)) { overText = true; break }
        }
      }
      root.dataset.text = overText ? 'true' : 'false'
      let label = ''
      if (mode === 'founders') label = portrait ? (portrait.getAttribute('data-role') || 'Profiles') : action?.matches('summary') ? (expanded ? 'Less' : 'Their story') : ''
      if (mode === 'expertise') label = action?.getAttribute('data-cursor-label') || card?.querySelector('h3')?.textContent?.trim() || ''
      if (mode === 'faq' && action) label = action.matches('summary') ? (expanded ? 'Close answer' : 'Read answer') : 'Say Hello'
      if (mode === 'hero' && action) label = action.matches('.story-intro__spin') ? 'Spin' : action.getAttribute('href')?.startsWith('#') ? 'Meet the team' : 'Explore'
      if (mode === 'contact' && action) label = 'Start a conversation'
      if (mode === 'footer' && action) label = 'Let’s connect'
      root.dataset.action = action ? 'true' : 'false'
      root.dataset.flip = event.clientX > window.innerWidth - 270 ? 'true' : 'false'
      root.dataset.detail = !social && label ? 'true' : 'false'
      root.dataset.expanded = expanded ? 'true' : 'false'
      root.dataset.email = action?.matches('a[href^="mailto:"]') ? 'true' : 'false'
      root.querySelectorAll('[data-pointer-label]').forEach(text => { if (text.textContent !== label) text.textContent = label })
    }
    const down = (event: PointerEvent) => { if (shown && event.button === 0) root.dataset.pressed = 'true' }
    const up = () => { root.dataset.pressed = 'false' }
    const keyboard = () => hide()
    const scroll = () => { if (lastPointer && shown) move(lastPointer) }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('pointercancel', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    document.addEventListener('keydown', keyboard)
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', scroll, { passive: true })
    media.addEventListener('change', hide)
    return () => {
      hide()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
      document.removeEventListener('keydown', keyboard)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', scroll)
      media.removeEventListener('change', hide)
    }
  }, [x, y])

  return <motion.div ref={ref} className="story-pointer font-grotesk" style={{ x, y }} data-visible="false" aria-hidden="true">
    <div className="story-cursor-hero story-cursor-design"><Planet size={25} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-founders story-cursor-design"><UsersThree size={22} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-expertise story-cursor-design"><Stack size={20} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-faq story-cursor-design"><Plus className="cursor-plus" size={20} /><Minus className="cursor-minus" size={20} /><span data-pointer-label="" /></div>
    <div className="story-cursor-contact story-cursor-design"><PaperPlaneTilt size={22} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-footer story-cursor-design"><ArrowUpRight size={22} /><span data-pointer-label="" /></div>
  </motion.div>
}
