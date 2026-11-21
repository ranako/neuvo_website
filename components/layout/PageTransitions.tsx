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
    let guard: ReturnType<typeof setTimeout> | undefined
    const onClick = (event: MouseEvent) => {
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
      document.removeEventListener('click', onClick, true)
      clearTimeout(guard)
      transition.current?.skipTransition()
      pending.current?.()
    }
  }, [router])

  return null
}
