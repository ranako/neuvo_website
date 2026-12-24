'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SiteElement, SiteText, useStudioEmail, useStudioSocialLinks } from '@/components/studio/SiteContent'
import { FOOTER_EMAIL, FOOTER_META } from '@/lib/footer'
import { studioEmailKey } from '@/lib/studio/site-links'
import './footer-garden.css'

const SOURCE = 'components/layout/Footer.tsx'
const model = '/models/footer/footer_compressed.glb'

// Hover rolls the label up and brings an identical copy in from below. The copy
// is a text-shadow, so a label edited in Studio rolls into itself with no
// duplicated markup for screen readers.
function Roll({ children }: { children: ReactNode }) {
  return <span className="footer-garden__roll"><span>{children}</span></span>
}

export function Footer() {
  const email = useStudioEmail()
  const socials = useStudioSocialLinks()
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const ui = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const emailText = useRef<HTMLSpanElement>(null)
  const newsletterButton = useRef<HTMLButtonElement>(null)
  const emailField = useRef<HTMLInputElement>(null)
  const restoreFocus = useRef(false)
  const [newsletter, setNewsletter] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copyTimer = useRef<ReturnType<typeof setTimeout>>()
  const pathname = usePathname()

  useEffect(() => {
    const host = scene.current
    if (!host) return
    const controller = new AbortController()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      import('./footerModel')
        .then(({ mountFooterModel }) => mountFooterModel(host, model, controller.signal))
        .catch(error => {
          if (!controller.signal.aborted) console.warn('Footer model unavailable', error)
        })
    }, { rootMargin: '400px' })
    observer.observe(host)
    return () => {
      observer.disconnect()
      controller.abort()
    }
  }, [pathname])

  useEffect(() => {
    const footer = root.current
    const host = footer?.parentElement
    if (!footer || !host) return
    const measure = () => host.style.setProperty('--footer-h', `${Math.ceil(footer.getBoundingClientRect().height)}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const footer = root.current
    // Use the wrapper: the sticky footer's own rectangle stops moving.
    const trigger = footer?.parentElement
    if (!footer || !trigger || !scene.current || !ui.current) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const outgoing = trigger.previousElementSibling ?? trigger
      const revealMotion = gsap.timeline({
        scrollTrigger: {
          trigger: outgoing, start: 'bottom bottom', end: () => ScrollTrigger.maxScroll(window),
          scrub: true, invalidateOnRefresh: true,
        },
      })
      revealMotion.fromTo(scene.current, {
        yPercent: 8, scale: 1.18, opacity: .48, transformOrigin: '50% 90%',
      }, {
        yPercent: 0, scale: 1, opacity: 1, duration: 1, ease: 'power2.out',
      }, 0)
      revealMotion.fromTo('.footer-garden__reveal-light', {
        scale: .4, opacity: 0,
      }, {
        scale: 1.35, opacity: .8, duration: .52, ease: 'power2.out',
      }, 0).to('.footer-garden__reveal-light', {
        scale: 1.75, opacity: 0, duration: .48, ease: 'power1.inOut',
      }, .52)
      revealMotion.fromTo(ui.current, { y: 42 }, { y: 0, duration: .62, ease: 'power2.out' }, .38)
      // CSS staggers the email, address and corner links in and back out.
      // Content is only hidden once this runs, so it never depends on script.
      const reveal = ScrollTrigger.create({
        trigger, start: 'bottom bottom+=35%',
        onToggle: self => { footer.dataset.reveal = self.isActive ? 'in' : 'armed' },
      })
      footer.dataset.reveal = reveal.isActive ? 'in' : 'armed'
      // Pages keep growing after mount (images, fonts, client navigation).
      // Re-measure when the document height changes so the triggers, and the
      // hidden-until-revealed content, never wait on stale positions.
      let height = document.documentElement.scrollHeight
      let frame = 0
      const watch = new ResizeObserver(() => {
        const next = document.documentElement.scrollHeight
        if (next === height) return
        height = next
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => ScrollTrigger.refresh())
      })
      watch.observe(document.body)
      return () => {
        watch.disconnect()
        cancelAnimationFrame(frame)
        delete footer.dataset.reveal
      }
    }, footer)
    return () => media.revert()
  }, [pathname])

  useEffect(() => {
    setNewsletter(false)
    setFeedback('')
    setInvalid(false)
    setCopyState('idle')
    return () => clearTimeout(copyTimer.current)
  }, [pathname])

  useEffect(() => {
    if (newsletter) emailField.current?.focus({ preventScroll: true })
    else if (restoreFocus.current) newsletterButton.current?.focus({ preventScroll: true })
    restoreFocus.current = false
  }, [newsletter])

  // Footer cursor: a dot that trails the pointer, a ring that opens over links,
  // a "Click to copy" disc over the email, a press squeeze and a click ripple.
  // Fine pointers with motion allowed only; elsewhere the native cursor stays.
  // Page cursors from other sections are hidden while inside the footer.
  useEffect(() => {
    const footer = root.current
    const node = cursor.current
    const dot = node?.querySelector<HTMLElement>('.footer-cursor__dot-pos')
    const ring = node?.querySelector<HTMLElement>('.footer-cursor__ring-pos')
    if (!footer || !node || !dot || !ring) return
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const target = { x: 0, y: 0 }, dotAt = { x: 0, y: 0 }, ringAt = { x: 0, y: 0 }
    let frame = 0, last = 0, shown = false

    const place = (el: HTMLElement, at: { x: number, y: number }) => { el.style.transform = `translate3d(${at.x}px,${at.y}px,0)` }
    const tick = (now: number) => {
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016)
      last = now
      // Frame-rate independent smoothing: the dot is tight, the ring trails.
      const d = 1 - Math.exp(-dt * 38), r = 1 - Math.exp(-dt * 15)
      dotAt.x += (target.x - dotAt.x) * d; dotAt.y += (target.y - dotAt.y) * d
      ringAt.x += (target.x - ringAt.x) * r; ringAt.y += (target.y - ringAt.y) * r
      place(dot, dotAt); place(ring, ringAt)
      const settled = Math.abs(target.x - ringAt.x) + Math.abs(target.y - ringAt.y) < .1
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const run = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick) } }
    const modeAt = (hit: Element | null) =>
      !hit ? 'default' : hit.closest('input') ? 'text' : hit.closest('.footer-garden__email') ? 'copy' : hit.closest('a,button') ? 'link' : 'default'
    const hide = () => {
      footer.dataset.pointer = 'false'
      footer.dataset.cursor = 'off'
      node.dataset.visible = 'false'
      node.dataset.pressed = 'false'
      shown = false
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !fine.matches) return hide()
      footer.dataset.pointer = 'true'
      if (calm.matches) { footer.dataset.cursor = 'off'; node.dataset.visible = 'false'; return }
      target.x = event.clientX; target.y = event.clientY
      if (!shown) {
        // Appear where the pointer is, not fly in from the corner.
        Object.assign(dotAt, target); Object.assign(ringAt, target)
        place(dot, dotAt); place(ring, ringAt)
        shown = true
      }
      footer.dataset.cursor = 'on'
      node.dataset.visible = 'true'
      node.dataset.mode = modeAt(event.target as Element)
      run()
    }
    // Scrolling moves the footer under a still pointer: re-read what is beneath.
    const rescan = () => {
      if (!shown) return
      const hit = document.elementFromPoint(target.x, target.y)
      if (!hit?.closest('#footer')) return hide()
      node.dataset.mode = modeAt(hit)
    }
    const down = (event: PointerEvent) => { if (shown && event.button === 0) node.dataset.pressed = 'true' }
    const up = () => { node.dataset.pressed = 'false' }
    const ripple = (event: MouseEvent) => {
      if (!shown || calm.matches) return
      const wave = document.createElement('span')
      wave.className = 'footer-cursor__ripple'
      node.append(wave)
      const at = `translate3d(${event.clientX}px,${event.clientY}px,0)`
      wave.animate(
        [{ transform: `${at} scale(.4)`, opacity: .55 }, { transform: `${at} scale(2.4)`, opacity: 0 }],
        { duration: 520, easing: 'cubic-bezier(.165,.84,.44,1)' },
      ).finished.then(() => wave.remove(), () => wave.remove())
    }
    const media = () => { if (!fine.matches || calm.matches) hide() }

    footer.addEventListener('pointermove', move)
    footer.addEventListener('pointerleave', hide)
    footer.addEventListener('pointerdown', down)
    footer.addEventListener('click', ripple)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('scroll', rescan, { passive: true })
    fine.addEventListener('change', media)
    calm.addEventListener('change', media)
    return () => {
      cancelAnimationFrame(frame)
      footer.removeEventListener('pointermove', move)
      footer.removeEventListener('pointerleave', hide)
      footer.removeEventListener('pointerdown', down)
      footer.removeEventListener('click', ripple)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('scroll', rescan)
      fine.removeEventListener('change', media)
      calm.removeEventListener('change', media)
    }
  }, [])

  const openNewsletter = () => {
    setNewsletter(true)
    setFeedback('')
    setInvalid(false)
  }
  const closeNewsletter = () => {
    restoreFocus.current = true
    setNewsletter(false)
    setFeedback('')
    setInvalid(false)
    if (emailField.current) emailField.current.value = ''
  }
  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const field = emailField.current
    const valid = Boolean(field?.value.trim() && field.validity.valid)
    setInvalid(!valid)
    // No provider is configured: no request, fake delay or fake success.
    setFeedback(valid ? 'Subscriptions aren’t open yet. Email us to stay in touch.' : 'Invalid email format')
    if (!valid) field?.focus()
  }
  const copyEmail = async () => {
    // Copy what is shown, so an address edited in Studio is the one copied.
    const address = emailText.current?.textContent?.trim() || email
    clearTimeout(copyTimer.current)
    try {
      await navigator.clipboard.writeText(address)
      setCopyState('copied')
    }
    catch {
      setCopyState('failed')
      window.location.href = `mailto:${address}`
    }
    copyTimer.current = setTimeout(() => setCopyState('idle'), 2600)
  }

  // Hidden states fade out, then become visibility:hidden in CSS, which also
  // removes them from the accessibility tree and the tab order.
  const hidden = (state: boolean) => ({ 'data-hidden': state ? 'true' : 'false' })

  return <footer ref={root} id="footer" className="footer-garden" aria-label="Neuvo Haus footer"
    data-newsletter={newsletter ? 'open' : 'closed'}
    onKeyDown={event => { if (event.key === 'Escape' && newsletter) closeNewsletter() }}>
    <div ref={scene} className="footer-garden__scene" aria-hidden="true" />
    <div className="footer-garden__reveal-light" aria-hidden="true" />

    <div ref={ui} className="footer-garden__ui">
      <div className="footer-garden__email-slot" data-step="0">
        <div className="footer-garden__swap" {...hidden(newsletter)}>
          <button type="button" className="footer-garden__email" onClick={copyEmail} tabIndex={newsletter ? -1 : undefined} data-studio-id={studioEmailKey} data-studio-kind="link">
            <span className="sr-only">Copy email address </span>
            <span ref={emailText}>{email === FOOTER_EMAIL ? <SiteText id="f922931878dd" value={email} source={SOURCE}/> : email}</span>
          </button>
          <p role="status" className="footer-garden__copy-status">
            {copyState === 'copied' ? 'Email copied' : copyState === 'failed' ? 'Couldn’t copy. Opening your mail app instead.' : ''}
          </p>
        </div>
      </div>

      <form id="footer-newsletter" className="footer-garden__newsletter footer-garden__swap" onSubmit={submitNewsletter} noValidate aria-label="Newsletter" {...hidden(!newsletter)}>
        <label htmlFor="footer-news-email" className="sr-only">Email address</label>
        <div className="footer-garden__field">
          <SiteElement component="input" cmsId="footer-news-email" cmsSource={SOURCE} ref={emailField} id="footer-news-email"
            name="email" type="email" required autoComplete="email" placeholder="Your email" tabIndex={newsletter ? undefined : -1}
            aria-invalid={invalid} aria-describedby="footer-news-feedback" onChange={() => { setInvalid(false); setFeedback('') }}/>
          <button type="submit" className="footer-garden__link footer-garden__ok" tabIndex={newsletter ? undefined : -1}>
            <Roll><SiteText id="footer-news-submit" value="Ok" source={SOURCE}/></Roll>
          </button>
          <span className="footer-garden__underline" aria-hidden="true" />
        </div>
        <p id="footer-news-feedback" className="footer-garden__feedback" role="status">{feedback}</p>
      </form>

      <div className="footer-garden__address">
        <span className="footer-garden__address-line" data-step="1"><SiteText id="footer-studio-name" value="Neuvo Haus" source={SOURCE}/></span>
        <span className="footer-garden__address-line" data-step="2"><SiteText id="9dd1f95a9477" value={FOOTER_META.location} source={SOURCE}/></span>
      </div>

      {/* One corner toggle: the reference's top-centre Close would sit under
          the site's navigation pill. */}
      <div className="footer-garden__news-slot" data-step="4">
        <button ref={newsletterButton} type="button" className="footer-garden__link footer-garden__toggle" aria-expanded={newsletter}
          aria-controls="footer-newsletter" onClick={newsletter ? closeNewsletter : openNewsletter}>
          <span className="footer-garden__swap" {...hidden(newsletter)}><Roll><SiteText id="footer-news-trigger" value="Newsletter" source={SOURCE}/></Roll></span>
          <span className="footer-garden__swap" {...hidden(!newsletter)}><Roll><SiteText id="footer-news-close" value="Close" source={SOURCE}/></Roll></span>
        </button>
      </div>

      <ul className="footer-garden__socials" data-step="4" aria-label="Social media">
        {socials.filter(social => social.href).map(social => <li key={social.id}>
          <a href={social.href} target="_blank" rel="noopener noreferrer" className="footer-garden__link" data-studio-id={social.id} data-studio-kind="link">
            <Roll><SiteText id="footer-social-label" value={social.label === 'LinkedIn' ? 'Linked In' : social.label} source={SOURCE}/></Roll>
          </a>
        </li>)}
      </ul>

      <nav aria-label="Legal" className="footer-garden__legal" data-step="4">
        {FOOTER_META.legal.map(link => <SiteElement key={link.href} component={Link} cmsId="dcd117d72905" cmsSource={SOURCE} href={link.href} className="footer-garden__link">
          <Roll><SiteText id="9a825b990aa5" value={link.label} source={SOURCE}/></Roll>
        </SiteElement>)}
      </nav>
    </div>

    <div ref={cursor} className="footer-cursor" aria-hidden="true" data-visible="false" data-mode="default" data-pressed="false" data-state={copyState}>
      <span className="footer-cursor__ring-pos">
        <span className="footer-cursor__ring" />
        <span className="footer-cursor__label">{copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Couldn’t copy' : 'Click to copy'}</span>
      </span>
      <span className="footer-cursor__dot-pos"><span className="footer-cursor__dot" /></span>
    </div>
  </footer>
}

export default Footer
