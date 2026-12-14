"use client"
import { SiteText } from '@/components/studio/SiteContent'

import { useEffect, useRef, useState } from 'react'
import { services, type ServiceId } from './services'

export function ServicePicker({ active, onSelect }: { active: ServiceId; onSelect: (id: ServiceId, instant: boolean) => void }) {
  const [expanded, setExpanded] = useState(false)
  const [visible, setVisible] = useState(false)
  const [instant, setInstant] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const plans = document.getElementById('plans')
    if (!plans) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (!entry.isIntersecting) setExpanded(false)
    })
    observer.observe(plans)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={root} className="pricing-service-picker" data-expanded={expanded} data-visible={visible} data-instant={instant}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setExpanded(true) }}
      onPointerLeave={event => { if (event.pointerType === 'mouse' && !root.current?.contains(document.activeElement)) setExpanded(false) }}
      onFocus={() => setExpanded(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false) }}
      onKeyDown={event => { if (event.key === 'Escape') { event.currentTarget.querySelector<HTMLButtonElement>('.pricing-service-picker__handle')?.focus(); setExpanded(false) } }}>
      <div className="pricing-service-picker__items" id="pricing-service-options" role="group" aria-label="Choose a service" aria-hidden={!expanded}>
        {services.map((service, index) => { return <button style={{ transitionDelay: expanded ? `${index * 25}ms` : '0ms' }} key={service.id} type="button" tabIndex={expanded ? 0 : -1}
          aria-pressed={active === service.id} onClick={event => {
            setInstant(event.detail === 0)
            onSelect(service.id, event.detail === 0)
            if (event.detail > 0) { event.currentTarget.blur(); setExpanded(true) }
          }}><span><SiteText id="d109b9667d53" value={service.label} source="components/pricing/ServicePicker.tsx"/></span></button> })}
      </div>
      <button className="pricing-service-picker__handle" type="button" aria-label="Choose pricing service" aria-expanded={expanded} aria-controls="pricing-service-options"
        onClick={event => { if (event.detail > 0) event.currentTarget.blur(); setExpanded(true) }}>
        <span aria-hidden="true" />
      </button>
    </div>
  )
}
