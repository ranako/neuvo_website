'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/** Shared pointer for the gallery and its dialog, outside transformed pin containers. */
export function ProjectCursor({ open }: { open: boolean }) {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!mounted) return
    const cursor = cursorRef.current
    if (!cursor) return
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const hide = () => { cursor.dataset.visible = 'false' }
    hide()
    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (!pointer.matches || event.pointerType !== 'mouse' || !target?.closest(open ? '.work-dialog' : '.works-gallery')) {
        hide()
        return
      }
      const action = target.closest<HTMLElement>('[data-cursor-label]')
      const label = action?.dataset.cursorLabel ?? ''
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      cursor.dataset.visible = 'true'
      cursor.dataset.pill = label ? 'true' : 'false'
      const text = cursor.querySelector('.project-pointer-label')!
      if (text.textContent !== label) text.textContent = label
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [open, mounted])

  return mounted ? createPortal(
    <div ref={cursorRef} className="project-pointer font-grotesk" aria-hidden="true" data-visible="false">
      <div className="project-pointer-lens"><i /></div>
      <div className="project-pointer-core" />
      <div className="project-pointer-shape">
        <span className="project-pointer-label" />
      </div>
    </div>, document.body
  ) : null
}
