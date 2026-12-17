'use client'

import { useEffect } from 'react'

const messages = [
  'Fine, I’ll wait here',
  'Just one more tab?',
  'I saved your spot',
  'Still here, still sketching',
  'Coffee break?',
  'Back to the Haus?',
]

export function TabPresence({ customIcon }: { customIcon: boolean }) {
  useEffect(() => {
    if (window.self !== window.top) return

    let pageTitle = ''
    let index = 0
    let timer: number | undefined
    function setIcon(away: boolean) {
      if (customIcon) return
      const normal = '/icons/neuvo.svg'
      const gold = '/icons/neuvo-away.svg'
      const link = document.head.querySelector<HTMLLinkElement>(`link[rel="icon"][href="${away ? normal : gold}"]`)
      if (link) link.href = away ? gold : normal
    }

    // Next can finish updating route metadata after the visitor switches tabs.
    const metadataChanges = new MutationObserver(() => {
      setIcon(true)
      if (document.title && document.title !== messages[index]) {
        pageTitle = document.title
        document.title = messages[index]
      }
    })

    function away() {
      if (timer !== undefined) return
      pageTitle = document.title
      index = 0
      document.title = messages[index]
      setIcon(true)
      metadataChanges.observe(document.head, { childList: true, subtree: true, characterData: true })
      timer = window.setInterval(() => {
        index = (index + 1) % messages.length
        document.title = messages[index]
      }, 6000)
    }

    function restore() {
      if (timer === undefined) return
      window.clearInterval(timer)
      timer = undefined
      metadataChanges.disconnect()
      if (document.title === messages[index]) document.title = pageTitle
      setIcon(false)
    }

    function syncVisibility() {
      if (document.hidden) away()
      else restore()
    }
    function onBlur() {
      // Moving focus into the booking widget or studio preview keeps the tab active.
      if (!document.hasFocus()) away()
    }

    document.addEventListener('visibilitychange', syncVisibility)
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', syncVisibility)
    window.addEventListener('pagehide', restore)
    window.addEventListener('pageshow', syncVisibility)
    syncVisibility()
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', syncVisibility)
      window.removeEventListener('pagehide', restore)
      window.removeEventListener('pageshow', syncVisibility)
      restore()
    }
  }, [customIcon])

  return null
}
