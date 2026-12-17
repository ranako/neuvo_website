'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SiteElement, SiteText } from '@/components/studio/SiteContent'
import { FOOTER_EMAIL, FOOTER_GROUPS, FOOTER_HEADLINE, FOOTER_META, FOOTER_SOCIALS } from '@/lib/footer'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './footer-garden.css'

const SOURCE = 'components/layout/Footer.tsx'
const model = '/models/footer/footer_compressed.glb'
const ease = [0.22, 1, 0.36, 1] as const

// Own the line animation with its DOM node so closing Newsletter creates fresh
// reversible triggers, rather than leaving a timeline attached to removed text.
function ClosingLine({ children, order }: { children: ReactNode; order: number }) {
  const line = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const node = line.current
    const trigger = node?.closest('footer')?.parentElement
    if (!node || !trigger) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(node, { yPercent: 110 }, {
        yPercent: 0, delay: order * .08, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger, start: 'bottom bottom+=45%', toggleActions: 'play none none reverse' },
      })
    }, node)
    return () => media.revert()
  }, [order, pathname])
  return <span className="footer-garden__line"><span ref={line} data-footer-line="">{children}</span></span>
}

export function Footer() {
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLSpanElement>(null)
  const newsletterButton = useRef<HTMLButtonElement>(null)
  const emailField = useRef<HTMLInputElement>(null)
  const emailLink = useRef<HTMLAnchorElement>(null)
  const [newsletter, setNewsletter] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copyTimer = useRef<ReturnType<typeof setTimeout>>()
  const reduced = useReducedMotion()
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
    if (!footer || !scene.current || !content.current) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      // Use the wrapper: the sticky child's rectangle stops moving.
      const trigger = footer.parentElement!
      gsap.fromTo(scene.current, { yPercent: -7, scale: 1.08 }, {
        yPercent: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger, start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
      gsap.fromTo(content.current, { y: 55 }, {
        y: 0, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom bottom', scrub: true },
      })
    }, footer)
    return () => media.revert()
  }, [pathname])

  useEffect(() => {
    setNewsletter(false)
    setFeedback('')
    setCopyState('idle')
    return () => clearTimeout(copyTimer.current)
  }, [pathname])

  // Event-driven pointer work: no animation loop or React scroll updates.
  useEffect(() => {
    const footer = root.current
    const pointer = cursor.current
    if (!footer || !pointer) return
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const hide = () => { footer.dataset.pointer = 'false'; pointer.dataset.visible = 'false' }
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') return hide()
      const box = footer.getBoundingClientRect()
      const target = event.target as Element
      const input = Boolean(target.closest('input'))
      footer.dataset.pointer = input ? 'false' : 'true'
      pointer.dataset.visible = input ? 'false' : 'true'
      pointer.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`
      pointer.dataset.action = target.closest('a,button') ? 'true' : 'false'
      footer.style.setProperty('--garden-x', `${(event.clientX - box.left) / box.width * 100}%`)
      footer.style.setProperty('--garden-y', `${(event.clientY - box.top) / box.height * 100}%`)
      scene.current?.style.setProperty('--depth-x', `${((event.clientX - box.left) / box.width - .5) * 12}px`)
      scene.current?.style.setProperty('--depth-y', `${((event.clientY - box.top) / box.height - .5) * 8}px`)
    }
    const down = () => { pointer.dataset.pressed = 'true' }
    const up = () => { pointer.dataset.pressed = 'false' }
    footer.addEventListener('pointermove', move)
    footer.addEventListener('pointerleave', hide)
    footer.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', hide)
    window.addEventListener('blur', hide)
    window.addEventListener('keydown', hide)
    window.addEventListener('scroll', hide, { passive: true })
    media.addEventListener('change', hide)
    return () => {
      footer.removeEventListener('pointermove', move)
      footer.removeEventListener('pointerleave', hide)
      footer.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', hide)
      window.removeEventListener('blur', hide)
      window.removeEventListener('keydown', hide)
      window.removeEventListener('scroll', hide)
      media.removeEventListener('change', hide)
    }
  }, [])

  const closeNewsletter = () => {
    setNewsletter(false)
    setFeedback('')
    setInvalid(false)
    newsletterButton.current?.focus({ preventScroll: true })
  }
  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const valid = Boolean(emailField.current?.value.trim() && emailField.current?.validity.valid)
    setInvalid(!valid)
    setFeedback(valid ? 'Subscriptions aren’t open yet. Please email us to stay in touch.' : 'Enter a valid email address, such as you@company.com.')
    if (!valid) emailField.current?.focus()
    // No request, fabricated loading delay or success: no provider is configured.
  }
  const copyEmail = async () => {
    const href = emailLink.current?.getAttribute('href') || `mailto:${FOOTER_EMAIL}`
    try {
      const address = decodeURIComponent(href.replace(/^mailto:/i, '').split('?')[0])
      await navigator.clipboard.writeText(address)
      setCopyState('copied')
    }
    catch { setCopyState('failed') }
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyState('idle'), 3500)
  }

  return <footer ref={root} id="footer" className="footer-garden font-grotesk" aria-label="Neuvo Haus footer"
    onKeyDown={event => { if (event.key === 'Escape' && newsletter) closeNewsletter() }}>
    <div ref={scene} className="footer-garden__scene" aria-hidden="true">
      <SiteElement component="img" cmsId="footer-garden-relief" cmsSource={SOURCE}
        src="/hero-scene/ivory-bird-relief.lossless.2ddd3246b681.png" alt="" loading="lazy" decoding="async" width={1672} height={941}/>
    </div>
    <div className="footer-garden__light" aria-hidden="true" />
    <div className="footer-garden__top">
      <SiteElement component={Link} cmsId="2e7c20c197e9" cmsSource={SOURCE} href="/" aria-label="Neuvo — home" className="footer-garden__brand">
        <SiteElement component={Image} cmsId="6f0a6d94b48a" cmsSource={SOURCE} src="/images/hero/neuvo-logo.svg" alt="Neuvo" width={140} height={41}/>
      </SiteElement>
      <nav aria-label="Footer" className="footer-garden__nav">
        {FOOTER_GROUPS.flatMap(group => group.links).filter(link => link.href !== '/blog').map(link =>
          <SiteElement key={link.href} component={Link} cmsId="dcd117d72905" cmsSource={SOURCE} href={link.href}
            aria-current={pathname === link.href ? 'page' : undefined} className="footer-garden__link">
            <SiteText id="9a825b990aa5" value={link.label} source={SOURCE}/>
          </SiteElement>)}
      </nav>
    </div>

    <div ref={content} className="footer-garden__center">
      <AnimatePresence initial={false} mode="wait" onExitComplete={() => { if (newsletter) requestAnimationFrame(() => emailField.current?.focus({ preventScroll: true })) }}>
        {newsletter ? <motion.div key="newsletter" className="footer-garden__newsletter" initial={{opacity: 0, y: reduced ? 0 : 16}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: reduced ? 0 : -12}} transition={{duration: reduced ? 0 : .32, ease}}>
          <button className="footer-garden__close footer-garden__link" type="button" onClick={closeNewsletter}><SiteText id="footer-news-close" value="Close" source={SOURCE}/><X size={16} aria-hidden="true"/></button>
          <h3 id="footer-newsletter-heading"><SiteText id="footer-news-title" value="A little more Neuvo." source={SOURCE}/></h3>
          <p id="footer-news-availability"><SiteText id="footer-news-unavailable" value="Studio updates. Subscriptions aren’t open yet." source={SOURCE}/></p>
          <form onSubmit={submitNewsletter} noValidate aria-labelledby="footer-newsletter-heading">
            <label htmlFor="footer-news-email" className="sr-only">Email address</label>
            <div className="footer-garden__field">
              <SiteElement component="input" cmsId="footer-news-email" cmsSource={SOURCE} ref={emailField} id="footer-news-email" name="email" type="email" required autoFocus autoComplete="email" placeholder="Your email address" aria-invalid={invalid} aria-describedby="footer-news-availability footer-news-feedback" onChange={() => {setInvalid(false); setFeedback('')}}/>
              <button type="submit" className="footer-garden__link"><SiteText id="footer-news-submit" value="Subscribe" source={SOURCE}/><ArrowUpRight size={19} aria-hidden="true"/></button>
            </div>
            <p id="footer-news-feedback" className="footer-garden__feedback" role="status">{feedback}</p>
          </form>
          <SiteElement component="a" cmsId="footer-news-contact" cmsSource={SOURCE} href={`mailto:${FOOTER_EMAIL}`} className="footer-garden__link"><SiteText id="footer-news-contact-label" value="Email the studio" source={SOURCE}/><ArrowUpRight size={16} aria-hidden="true"/></SiteElement>
        </motion.div> : <motion.div key="invitation" className="footer-garden__invitation" initial={false} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: reduced ? 0 : -16}} transition={{duration: reduced ? 0 : .32, ease}}>
          <h2 id="footer-heading">
            <ClosingLine order={0}><SiteText id="7aa7a2c03f00" value={FOOTER_HEADLINE.lead} source={SOURCE}/></ClosingLine>
            <ClosingLine order={1}><SiteText id="5f6654023c07" value={FOOTER_HEADLINE.accent} source={SOURCE}/></ClosingLine>
          </h2>
          <div className="footer-garden__contact">
            <SiteElement component="a" ref={emailLink} cmsId="3224b0368490" cmsSource={SOURCE} href={`mailto:${FOOTER_EMAIL}`} className="footer-garden__email footer-garden__link"><SiteText id="f922931878dd" value={FOOTER_EMAIL} source={SOURCE}/><ArrowUpRight aria-hidden="true"/></SiteElement>
            <button type="button" className="footer-garden__copy" onClick={copyEmail} aria-label="Copy studio email address">{copyState === 'copied' ? <Check size={18}/> : <Copy size={18}/>}</button>
          </div>
          <p role="status" className="footer-garden__copy-feedback">{copyState === 'copied' ? 'Email copied' : copyState === 'failed' ? 'Couldn’t copy. Select the email address to copy it manually.' : ''}</p>
        </motion.div>}
      </AnimatePresence>
    </div>

    <div className="footer-garden__bottom">
      <button ref={newsletterButton} type="button" className="footer-garden__link footer-garden__news-trigger" aria-expanded={newsletter} onClick={() => {setNewsletter(true); setFeedback('')}}><SiteText id="footer-news-trigger" value="Newsletter" source={SOURCE}/><ArrowUpRight size={16} aria-hidden="true"/></button>
      <div className="footer-garden__location"><SiteText id="footer-studio-name" value="Neuvo Haus" source={SOURCE}/><br/><SiteText id="9dd1f95a9477" value={FOOTER_META.location} source={SOURCE}/></div>
      <ul className="footer-garden__socials" aria-label="Social media">{FOOTER_SOCIALS.map(social => <li key={social.href}><SiteElement component="a" cmsId="31e804f24017" cmsInstance={social.label} cmsSource={SOURCE} href={social.href} target="_blank" rel="noopener noreferrer" className="footer-garden__link"><SiteText id="footer-social-label" value={social.label} source={SOURCE}/><ArrowUpRight size={14} aria-hidden="true"/></SiteElement></li>)}</ul>
    </div>
    <div className="footer-garden__legal"><p><SiteText id="b6aba2e38c2d" value={FOOTER_META.copyright} source={SOURCE}/></p><nav aria-label="Legal">{FOOTER_META.legal.map(link => <SiteElement key={link.href} component={Link} cmsId="dcd117d72905" cmsSource={SOURCE} href={link.href} className="footer-garden__link"><SiteText id="9a825b990aa5" value={link.label} source={SOURCE}/></SiteElement>)}</nav></div>
    <span ref={cursor} className="footer-garden__cursor" aria-hidden="true" data-visible="false"><span><ArrowUpRight size={19}/></span></span>
  </footer>
}

export default Footer
