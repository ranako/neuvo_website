"use client"
import { FOOTER_EMAIL } from '@/lib/footer'
import { SiteText, SiteElement, useStudioEmail } from '@/components/studio/SiteContent'
import { studioEmailKey } from '@/lib/studio/site-links'


import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function ContactMessage() {
  const email = useStudioEmail()
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const sending = useRef(false)
  const submission = useRef<{ payload: string; id: string } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState(0)
  const [mobile, setMobile] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const steps = ['First, a little about you.', 'What is on your mind?', 'Tell us a little more.']
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = () => setMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  const validate = (panel?: number) => {
    const fields = Array.from(formRef.current?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea') ?? [])
    const invalid = fields.find(field => (panel === undefined || field.closest('[data-step]')?.getAttribute('data-step') === String(panel)) && !field.checkValidity())
    if (!invalid) return true
    if (mobile) setStep(Number(invalid.closest('[data-step]')?.getAttribute('data-step') ?? 0))
    requestAnimationFrame(() => { invalid.focus({ preventScroll: true }); invalid.reportValidity() })
    return false
  }
  const changeStep = (next: number) => {
    if (sending.current || next < 0 || next > 2) return
    if (next > step && !validate(step)) return
    setStep(next)
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current || !validate()) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    const payload = JSON.stringify(fields)
    sending.current = true
    setStatus('sending')
    setError('')
    try {
      if (submission.current?.payload !== payload) {
        submission.current = { payload, id: crypto.randomUUID() }
      }
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, submissionId: submission.current.id }),
      })
      if (!response.ok) {
        if (response.status === 503) setError(`Online messaging is temporarily unavailable. Please email ${email} directly.`)
        else if (response.status === 429) setError(`Too many messages were attempted. Try again in 15 minutes or email ${email}.`)
        else if (response.status === 400) setError('Please check your details and enter a message of at least 10 characters.')
        else throw new Error('Contact submission failed')
        setStatus('error')
        return
      }
      submission.current = null
      form.reset()
      setStep(0)
      setStatus('success')
    } catch {
      setError(`Your message could not be sent. Your text is still here. Please try again or email ${email}.`)
      setStatus('error')
    } finally {
      sending.current = false
    }
  }
  return (
    <section className="contact-message" id="message" aria-labelledby="message-heading">
      <header className="contact-message__intro">
        <p className="contact-schedule__label"><SiteText id="cbcdc1d2c4c2" value={"01 / A note to the studio"} source="components/contact/ContactMessage.tsx"/></p>
        <h2 id="message-heading"><SiteText id="53b44e507b43" value={"Tell us what"} source="components/contact/ContactMessage.tsx"/><br /><em><SiteText id="f34ac6ed3ee1" value={"you have in mind."} source="components/contact/ContactMessage.tsx"/></em></h2>
        <p><SiteText id="24af96751da1" value={"Put your idea into words. We’ll take it from there."} source="components/contact/ContactMessage.tsx"/></p>
      </header>
      <form ref={formRef} action="/api/contact" method="post" noValidate className="contact-message__form" onSubmit={event => { if (mobile && step < 2) { event.preventDefault(); changeStep(step + 1) } else void sendMessage(event) }} aria-busy={status === 'sending'}>
        <input type="text" name="companyWebsite" hidden tabIndex={-1} autoComplete="off" />
        <div className="contact-message__recipient">
          <span className="contact-message__mailmark" aria-hidden="true"><Mail size={22} strokeWidth={1.5} /></span>
          <span><SiteText id="16d6e983834d" value={"To "} source="components/contact/ContactMessage.tsx"/><strong><SiteText id="371088499755" value={"Neuvo Haus"} source="components/contact/ContactMessage.tsx"/></strong></span>
          <a href={`mailto:${email}`} data-studio-id={studioEmailKey} data-studio-kind="link">{email === FOOTER_EMAIL ? <SiteText id="4f5f6b8fa694" value={email} source="components/contact/ContactMessage.tsx"/> : email}</a>
        </div>
        <div className="contact-message__steps" aria-live="polite"><span><SiteText id="88ca277f5868" value={"0"} source="components/contact/ContactMessage.tsx"/>{step + 1} <SiteText id="236687d0ca63" value={" / 03"} source="components/contact/ContactMessage.tsx"/></span><p><SiteText id="8040d8a10a69" value={steps[step]} source="components/contact/ContactMessage.tsx"/></p><div aria-hidden="true">{steps.map((_, index) => <i key={index} data-complete={index <= step} />)}</div></div>
        <div className="contact-message__slider" onTouchStart={event => {
          if ((event.target as HTMLElement).closest('input, textarea, button, a')) return
          touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
        }} onTouchEnd={event => {
          const start = touchStart.current
          touchStart.current = null
          if (!start || !mobile) return
          const dx = event.changedTouches[0].clientX - start.x
          const dy = event.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) changeStep(step + (dx < 0 ? 1 : -1))
        }}>
        <fieldset className="contact-message__fields" disabled={status === 'sending'} style={{ '--message-step': step } as React.CSSProperties}>
          <div className="contact-message__panel contact-message__row" data-step="0" data-active={step === 0} aria-hidden={mobile && step !== 0}>
            <div className="contact-message__field"><label htmlFor="message-name"><SiteText id="d263ba100f7e" value={"Your name"} source="components/contact/ContactMessage.tsx"/></label><SiteElement component={Input} cmsId="contact-name-field" cmsSource="components/contact/ContactMessage.tsx" tabIndex={mobile && step !== 0 ? -1 : 0} id="message-name" name="name" autoComplete="name" required maxLength={80} placeholder="How should we call you?" /></div>
            <div className="contact-message__field"><label htmlFor="message-email"><SiteText id="1471919f9aff" value={"Email address"} source="components/contact/ContactMessage.tsx"/></label><SiteElement component={Input} cmsId="contact-email-field" cmsSource="components/contact/ContactMessage.tsx" tabIndex={mobile && step !== 0 ? -1 : 0} id="message-email" name="email" type="email" autoComplete="email" required maxLength={160} placeholder="you@company.com" /></div>
          </div>
          <div className="contact-message__panel contact-message__field" data-step="1" data-active={step === 1} aria-hidden={mobile && step !== 1}><label htmlFor="message-subject"><SiteText id="594a50d07fe5" value={"Subject"} source="components/contact/ContactMessage.tsx"/></label><SiteElement component={Input} cmsId="contact-subject-field" cmsSource="components/contact/ContactMessage.tsx" tabIndex={mobile && step !== 1 ? -1 : 0} id="message-subject" name="subject" required maxLength={100} placeholder="What are you thinking about?" /><p className="contact-message__card-hint"><SiteText id="620019b776aa" value={"A new brand, a website, or an idea worth exploring."} source="components/contact/ContactMessage.tsx"/></p></div>
          <div className="contact-message__panel contact-message__field" data-step="2" data-active={step === 2} aria-hidden={mobile && step !== 2}><label htmlFor="message-body"><SiteText id="e7c30435f1f7" value={"Your message"} source="components/contact/ContactMessage.tsx"/></label><SiteElement component={Textarea} cmsId="contact-message-field" cmsSource="components/contact/ContactMessage.tsx" tabIndex={mobile && step !== 2 ? -1 : 0} id="message-body" name="message" required minLength={10} maxLength={5000} rows={5} placeholder="Tell us about your project, what you need, or where you want to go next." aria-describedby="message-help" /></div>
        </fieldset>
        </div>
        <div className="contact-message__step-nav"><button type="button" disabled={step === 0 || status === 'sending'} onClick={() => changeStep(step - 1)}><ArrowLeft size={18} /> <SiteText id="c1a7075da0e1" value={" Back"} source="components/contact/ContactMessage.tsx"/></button><span><SiteText id="c4ad94bb8dbe" value={"Swipe to move between cards"} source="components/contact/ContactMessage.tsx"/></span>{step < 2 && <button type="button" onClick={() => changeStep(step + 1)}><SiteText id="4b40003ab33e" value={"Next "} source="components/contact/ContactMessage.tsx"/><ArrowRight size={18} /></button>}</div>
        <div className="contact-message__actions">
          <p id="message-help"><SiteText id="a75f8636553e" value={"Your message goes straight to our inbox."} source="components/contact/ContactMessage.tsx"/><br /><SiteText id="30e57de50d9b" value={"We can reply to the email you provide."} source="components/contact/ContactMessage.tsx"/></p>
          <button className="contact-message__send" data-ready={step === 2} type="submit" disabled={status === 'sending'}><SiteText id="20a379e5f565" value={status === 'sending' ? 'Sending...' : 'Send message'} source="components/contact/ContactMessage.tsx"/> <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" /></button>
        </div>
        <div className="contact-message__feedback" role={status === 'error' ? 'alert' : 'status'}>
          {status === 'success' && <p><SiteText id="40cfdff420ff" value={"Message sent. Thank you for getting in touch."} source="components/contact/ContactMessage.tsx"/></p>}
          {status === 'error' && <p><SiteText id="4c1b9f2e271d" value={error} source="components/contact/ContactMessage.tsx"/></p>}
        </div>
      </form>
    </section>
  )
}
