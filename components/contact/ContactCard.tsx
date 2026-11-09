"use client"

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'

export function ContactCard() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const reset = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (reset.current) clearTimeout(reset.current) }, [])

  async function copyEmail() {
    if (reset.current) clearTimeout(reset.current)
    try {
      await navigator.clipboard.writeText('neuvohaus@gmail.com')
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    reset.current = setTimeout(() => setStatus('idle'), 2500)
  }

  return (
    <div className="contact-card">
      <div className="contact-card__icon" aria-hidden="true"><Mail size={24} strokeWidth={1.5} /></div>
      <h2>Tell us what you have in mind.</h2>
      <p>A rough idea is a great place to start.</p>
      <a className="contact-card__send" href="mailto:neuvohaus@gmail.com">
        <span>Start a conversation</span><ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" />
      </a>
      <div className="contact-card__address">
        <span>neuvohaus@gmail.com</span>
        <button type="button" onClick={copyEmail} aria-label={status === 'copied' ? 'Email copied' : 'Copy email address'}>
          {status === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        </button>
      </div>
      <span className="contact-card__status" role="status">{status === 'copied' ? 'Email copied' : status === 'error' ? 'Select the email address to copy it.' : ''}</span>
    </div>
  )
}
