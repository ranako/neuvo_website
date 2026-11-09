"use client"

import { useRef, useState, type FormEvent } from 'react'
import emailjs from '@emailjs/browser'
import { ArrowUpRight, Mail } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function ContactMessage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const sending = useRef(false)

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
    if (!serviceId || !templateId || !publicKey) {
      setError('Online messaging is not connected yet. Please email neuvohaus@gmail.com directly.')
      setStatus('error')
      return
    }
    sending.current = true
    setStatus('sending')
    setError('')
    try {
      await emailjs.sendForm(serviceId, templateId, form, { publicKey })
      form.reset()
      setStatus('success')
    } catch {
      setError('Your message could not be sent. Your text is still here. Please try again or email neuvohaus@gmail.com.')
      setStatus('error')
    } finally {
      sending.current = false
    }
  }
  return (
    <section className="contact-message" id="message" aria-labelledby="message-heading">
      <header className="contact-message__intro">
        <h2 id="message-heading">Less scheduling.<br /><em>More saying hello.</em></h2>
        <p>Put your idea into words. We&rsquo;ll take it from there.</p>
      </header>
      <form className="contact-message__form" onSubmit={sendMessage} aria-busy={status === 'sending'}>
        <div className="contact-message__recipient">
          <span className="contact-message__mailmark" aria-hidden="true"><Mail size={22} strokeWidth={1.5} /></span>
          <span>To <strong>Neuvo Haus</strong></span>
          <a href="mailto:neuvohaus@gmail.com">neuvohaus@gmail.com</a>
        </div>
        <fieldset className="contact-message__fields" disabled={status === 'sending'}>
          <div className="contact-message__row">
            <div className="contact-message__field"><label htmlFor="message-name">Your name</label><Input id="message-name" name="name" autoComplete="name" required maxLength={80} placeholder="How should we call you?" /></div>
            <div className="contact-message__field"><label htmlFor="message-email">Email address</label><Input id="message-email" name="email" type="email" autoComplete="email" required maxLength={160} placeholder="you@company.com" /></div>
          </div>
          <div className="contact-message__field"><label htmlFor="message-subject">Subject</label><Input id="message-subject" name="subject" required maxLength={100} placeholder="What are you thinking about?" /></div>
          <div className="contact-message__field"><label htmlFor="message-body">Your message</label><Textarea id="message-body" name="message" required minLength={10} maxLength={5000} rows={5} placeholder="Tell us about your project, what you need, or where you want to go next." aria-describedby="message-help" /></div>
        </fieldset>
        <div className="contact-message__actions">
          <p id="message-help">Your message goes straight to our inbox.<br />We can reply to the email you provide.</p>
          <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send message'} <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" /></button>
        </div>
        <div className="contact-message__feedback" role={status === 'error' ? 'alert' : 'status'}>
          {status === 'success' && <p>Message sent. Thank you for getting in touch.</p>}
          {status === 'error' && <p>{error}</p>}
        </div>
      </form>
    </section>
  )
}
