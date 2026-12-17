"use client"
import { FOOTER_EMAIL } from '@/lib/footer'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'

export function ContactCard() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const reset = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (reset.current) clearTimeout(reset.current) }, [])

  async function copyEmail() {
    if (reset.current) clearTimeout(reset.current)
    try {
      await navigator.clipboard.writeText(FOOTER_EMAIL)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    reset.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="contact-card">
      <div className="contact-card__icon" aria-hidden="true"><Mail size={24} strokeWidth={1.5} /></div>
      <h2><SiteText id="618e92cd8af2" value={"Tell us what you have in mind."} source="components/contact/ContactCard.tsx"/></h2>
      <p><SiteText id="b04382017b78" value={"A rough idea is a great place to start."} source="components/contact/ContactCard.tsx"/></p>
      <SiteElement component={"a"} cmsId="b7ad434e7239" cmsSource="components/contact/ContactCard.tsx" className="contact-card__send" href={`mailto:${FOOTER_EMAIL}`}>
        <span><SiteText id="a4ed29d3eac5" value={"Start a conversation"} source="components/contact/ContactCard.tsx"/></span><ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
      </SiteElement>
      <div className="contact-card__address">
        <span><SiteText id="84440d1b7349" value={FOOTER_EMAIL} source="components/contact/ContactCard.tsx"/></span>
        <button type="button" onClick={copyEmail} aria-label={status === 'copied' ? 'Email copied' : 'Copy email address'}>
          {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        </button>
      </div>
      <span className="contact-card__status" role="status"><SiteText id="c60e53a4243b" value={status === 'copied' ? 'Email copied' : status === 'error' ? 'Select the email address to copy it.' : ''} source="components/contact/ContactCard.tsx"/></span>
    </div>
  )
}
