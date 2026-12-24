"use client"
import { SiteText, SiteElement, useStudioPrices } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Minus, Zap } from 'lucide-react'

import { services, type ServiceId } from './services'
import { ServicePicker } from './ServicePicker'

export function PricingPlans() {
  const [serviceId, setServiceId] = useState<ServiceId>('uiux')
  const changeAnimation = useRef<Animation | null>(null)
  const service = services.find(item => item.id === serviceId)!
  const prices = useStudioPrices()
  const plans = ['Basic', 'Professional', 'Enterprise'].map((name, index) => ({ name, description: service.descriptions[index], price: prices?.[`${service.id}-${index}`] ?? service.prices[index], included: service.included[index] }))
  function changeService(id: ServiceId, instant: boolean) {
    if (id === serviceId) return
    changeAnimation.current?.cancel()
    setServiceId(id)
    if (!instant && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const content = section.current?.querySelector('.pricing-plans__service')
      if (content) changeAnimation.current = content.animate([{ opacity: .35, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 250, easing: 'cubic-bezier(.23,1,.32,1)' })
    }
  }
  useEffect(() => () => changeAnimation.current?.cancel(), [])
  const [currency, setCurrency] = useState<'INR' | 'USD' | 'GBP'>('INR')
  const [rates, setRates] = useState<Partial<Record<'USD' | 'GBP', number>>>({})
  const [rateDate, setRateDate] = useState('')
  const [rateError, setRateError] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setRateError(false)
    async function loadRates() {
      try {
        const response = await fetch('https://api.frankfurter.dev/v2/rates?base=INR&quotes=USD,GBP', { signal: controller.signal })
        if (!response.ok) throw new Error('Rates unavailable')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('Invalid rates')
        const next: Partial<Record<'USD' | 'GBP', number>> = {}
        for (const row of data) {
          if (row.base === 'INR' && (row.quote === 'USD' || row.quote === 'GBP') && typeof row.rate === 'number' && Number.isFinite(row.rate) && row.rate > 0) next[row.quote as 'USD' | 'GBP'] = row.rate
        }
        if (!next.USD || !next.GBP) throw new Error('Incomplete rates')
        setRates(next)
        setRateDate(typeof data[0]?.date === 'string' ? data[0].date : '')
      } catch {
        if (!controller.signal.aborted) setRateError(true)
      }
    }
    loadRates()
    return () => controller.abort()
  }, [retry])
  function formatPrice(amount: number) {
    const rate = currency === 'INR' ? 1 : rates[currency]
    if (!rate) return rateError ? 'Unavailable' : 'Loading...'
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : currency === 'GBP' ? 'en-GB' : 'en-US', {
      style: 'currency', currency, maximumFractionDigits: 0,
    }).format(amount * rate)
  }
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = section.current
    if (!root) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches || !('IntersectionObserver' in window)) return
    const cards = [...root.querySelectorAll<HTMLElement>('.pricing-plan')]
    const animations = new Set<Animation>()
    // Content is always visible by default, including before hydration.
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const card = entry.target as HTMLElement
        const index = cards.indexOf(card)
        const animation = card.animate([
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 450, delay: window.innerWidth >= 768 ? index * 60 : 0, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })
        animations.add(animation)
        animation.onfinish = () => animations.delete(animation)
        observer.unobserve(card)
      })
    }, { threshold: .15 })
    cards.forEach(card => observer.observe(card))
    const stop = () => {
      if (media.matches) { observer.disconnect(); animations.forEach(animation => animation.cancel()); animations.clear() }
    }
    media.addEventListener('change', stop)
    return () => { observer.disconnect(); media.removeEventListener('change', stop); animations.forEach(animation => animation.cancel()) }
  }, [])
  return (
    <section ref={section} className="pricing-plans" id="plans" aria-labelledby="plans-heading">
      <div className="pricing-currency">
        <h2><SiteText id="de0355d01830" value={"Select Your Currency"} source="components/pricing/PricingPlans.tsx"/></h2>
        <div role="group" aria-label="Pricing currency">
          {(['USD', 'INR', 'GBP'] as const).map(code => (
            <button key={code} type="button" aria-pressed={currency === code} onClick={() => setCurrency(code)}>
              <SiteText id="492e2930c58e" value={code === 'USD' ? '$' : code === 'GBP' ? '\u00a3' : '\u20b9'} source="components/pricing/PricingPlans.tsx"/> <SiteText id="a11ebbdfb95e" value={code} source="components/pricing/PricingPlans.tsx"/>
            </button>
          ))}
        </div>
      </div>
      <p className="pricing-currency__notice" role="status">
        <SiteText id="4ac0d53ff1ea" value={currency === 'INR' ? 'Prices shown in Indian rupees.' : rates[currency] ? `Approximate ${currency} equivalents${rateDate ? ` at reference rates dated ${rateDate}` : ''}. Final quote confirmed before booking.` : rateError ? 'Exchange rates could not load. Choose INR or try again.' : 'Loading reference exchange rates...'} source="components/pricing/PricingPlans.tsx"/>
        {rateError && currency !== 'INR' && <button type="button" onClick={() => setRetry(value => value + 1)}><SiteText id="c10d3f95896b" value={"Retry"} source="components/pricing/PricingPlans.tsx"/></button>}
      </p>
      <ServicePicker active={serviceId} onSelect={changeService} />
      <div className="pricing-plans__service">
      <header className="pricing-plans__heading">
        <h2 id="plans-heading" aria-live="polite"><SiteText id="6cada5beb5e1" value={service.title} source="components/pricing/PricingPlans.tsx"/></h2>
        <p><SiteText id="a0758a852fcc" value={service.description} source="components/pricing/PricingPlans.tsx"/></p>
        {service.estimated && <p className="pricing-plans__estimate"><SiteText id="f4a5f1f9a050" value={"Illustrative starting estimates. Scope and final pricing confirmed after consultation."} source="components/pricing/PricingPlans.tsx"/></p>}
      </header>
      <div className="pricing-plans__grid">
        {plans.map((plan, index) => (
          <article className={`pricing-plan ${index === 1 ? 'pricing-plan--recommended' : ''}`} key={plan.name} aria-labelledby={`plan-${index}`}>
            {index === 1 && <div className="pricing-plan__recommendation"><Zap size={14} aria-hidden="true" /><SiteText id="c38d3d45c3e7" value={"Most Recommended"} source="components/pricing/PricingPlans.tsx"/></div>}
            <div className="pricing-plan__body">
              <header className="pricing-plan__head"><h3 id={`plan-${index}`}><SiteText id="15a8ffb3b206" value={plan.name} source="components/pricing/PricingPlans.tsx"/></h3><p><SiteText id="23ab8ac7cb1e" value={plan.description} source="components/pricing/PricingPlans.tsx"/></p></header>
              <div className="pricing-plan__content">
                <p className="pricing-plan__price">{service.estimated && <span className="pricing-plan__from"><SiteText id="db5307bd9231" value={"From "} source="components/pricing/PricingPlans.tsx"/></span>}{prices?.[`${service.id}-${index}`] === undefined ? <SiteText id="8b96462e7444" value={formatPrice(plan.price)} source="components/pricing/PricingPlans.tsx"/> : formatPrice(plan.price)}</p>
                <ul>{service.features.map((feature, featureIndex) => {
                  const included = featureIndex < plan.included
                  return <li key={feature} data-included={included}>
                    {included ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
                    <span><SiteText id="a9d9cdc34539" value={feature} source="components/pricing/PricingPlans.tsx"/><span className="sr-only"><SiteText id="8587b737b920" value={included ? ', included' : ', not included'} source="components/pricing/PricingPlans.tsx"/></span></span>
                  </li>
                })}</ul>
                <SiteElement cmsInstance={plan.name} component={Link} cmsId="ce1045f9862f" cmsSource="components/pricing/PricingPlans.tsx" href={`/contact#schedule`} className="pricing-plan__cta" aria-label={`Get started with ${plan.name}`}><span><SiteText id="b33c6e538af3" value={"Get Started"} source="components/pricing/PricingPlans.tsx"/></span><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" /></SiteElement>
              </div>
            </div>
          </article>
        ))}
      </div>
      </div>
    </section>
  )
}
