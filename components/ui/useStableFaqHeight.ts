'use client'

import { useLayoutEffect, useRef } from 'react'

/** Reserve the space needed by the tallest answer at the current width. */
export function useStableFaqHeight(questionCount: number) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const list = ref.current
    if (!list || !questionCount) return
    const headers = [...list.querySelectorAll<HTMLElement>('[data-faq-header]')]
    const answers = [...list.querySelectorAll<HTMLElement>('[data-faq-measure]')]
    const note = list.querySelector<HTMLElement>('[data-faq-note]')
    const measure = () => {
      const rows = headers.reduce((height, header) => {
        const style = getComputedStyle(header.parentElement!)
        return height + header.getBoundingClientRect().height + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
      }, 0)
      const answer = Math.max(0, ...answers.map(item => item.getBoundingClientRect().height))
      const noteStyle = note ? getComputedStyle(note) : null
      const noteHeight = note && noteStyle ? note.getBoundingClientRect().height + parseFloat(noteStyle.marginTop) + parseFloat(noteStyle.marginBottom) : 0
      list.style.minHeight = `${Math.ceil(rows + answer + noteHeight) + 2}px`
    }
    const observer = new ResizeObserver(measure)
    for (const item of [...headers, ...answers, ...(note ? [note] : [])]) observer.observe(item)
    measure()
    return () => { observer.disconnect(); list.style.removeProperty('min-height') }
  }, [questionCount])
  return ref
}
