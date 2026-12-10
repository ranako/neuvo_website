'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { Plus, Minus, UsersThree, Stack } from '@phosphor-icons/react'

/** One page-scoped pointer layer. Position never enters React state. */
export function StoryCursor() {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, { stiffness: 900, damping: 48, mass: .35 })
  const springY = useSpring(y, { stiffness: 900, damping: 48, mass: .35 })

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let active: Element | null = null
    let shown = false
    const hide = () => {
      root.dataset.visible = 'false'
      root.dataset.pressed = 'false'
      active?.classList.remove('story-pointer-active')
      active = null
      shown = false
    }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') return hide()
      const hit = document.elementFromPoint(event.clientX, event.clientY)
      const section = hit?.closest('.founder-story,.story-expertise,.story-faq')
      if (!section) return hide()
      if (active !== section) {
        active?.classList.remove('story-pointer-active')
        active = section
        active.classList.add('story-pointer-active')
      }
      x.set(event.clientX)
      y.set(event.clientY)
      if (!shown) { springX.jump(event.clientX); springY.jump(event.clientY) }
      shown = true
      root.dataset.visible = 'true'
      const mode = section.matches('.founder-story') ? 'founders' : section.matches('.story-expertise') ? 'expertise' : 'faq'
      root.dataset.section = mode
      const action = hit?.closest('a,button,summary')
      const expanded = !!action?.closest('details')?.hasAttribute('open')
      const card = hit?.closest('.story-expertise-card')
      const portrait = hit?.closest('figure')
      const social = hit?.closest('.founder-social-placeholder')
      root.dataset.social = social ? 'true' : 'false'
      if (social) { springX.jump(event.clientX); springY.jump(event.clientY) }
      let label = ''
      if (mode === 'founders') label = portrait ? (portrait.getAttribute('data-role') || 'Profiles') : action?.matches('summary') ? (expanded ? 'Less' : 'Their story') : ''
      if (mode === 'expertise') label = card?.querySelector('h3')?.textContent?.trim() || ''
      if (mode === 'faq' && action) label = action.matches('summary') ? (expanded ? 'Close answer' : 'Read answer') : 'Say Hello'
      root.dataset.action = action ? 'true' : 'false'
      root.dataset.detail = !social && label ? 'true' : 'false'
      root.dataset.expanded = expanded ? 'true' : 'false'
      root.dataset.email = action?.matches('a[href^="mailto:"]') ? 'true' : 'false'
      root.querySelectorAll('[data-pointer-label]').forEach(text => { if (text.textContent !== label) text.textContent = label })
    }
    const down = (event: PointerEvent) => { if (shown && event.button === 0) root.dataset.pressed = 'true' }
    const up = () => { root.dataset.pressed = 'false' }
    const keyboard = () => hide()
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointerup', up, { passive: true })
    document.addEventListener('pointercancel', hide)
    document.documentElement.addEventListener('pointerleave', hide)
    document.addEventListener('keydown', keyboard)
    window.addEventListener('blur', hide)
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
      media.removeEventListener('change', hide)
    }
  }, [x, y, springX, springY])

  return <motion.div ref={ref} className="story-pointer font-grotesk" style={{ x: springX, y: springY }} data-visible="false" aria-hidden="true">
    <div className="story-cursor-founders story-cursor-design"><UsersThree size={22} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-expertise story-cursor-design"><Stack size={20} weight="light" /><span data-pointer-label="" /></div>
    <div className="story-cursor-faq story-cursor-design"><Plus className="cursor-plus" size={20} /><Minus className="cursor-minus" size={20} /><span data-pointer-label="" /></div>
  </motion.div>
}
