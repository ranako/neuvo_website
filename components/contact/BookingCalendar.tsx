"use client"
import { SiteText } from '@/components/studio/SiteContent'


import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { studioBookingKey } from '@/lib/studio/site-links'

const Loading = () => <div className="contact-schedule__loading" role="status"><SiteText id="948217d57bc9" value={"Loading available times..."} source="components/contact/BookingCalendar.tsx"/></div>

const Cal = dynamic(() => import('@calcom/embed-react'), {
  ssr: false,
  loading: Loading,
})

export function BookingCalendar({ eventPath }: { eventPath: string }) {
  // The Cal.com app is heavy and sits below the fold: start it about a screen
  // and a half before it scrolls into view, showing the usual loading line until then.
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = box.current
    if (!element || near) return
    if (typeof IntersectionObserver === 'undefined') return setNear(true)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setNear(true)
    }, { rootMargin: '150% 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [near])
  return (
    <div className="contact-schedule__calendar" ref={box}>
      {near ? <Cal
        namespace="neuvo-contact"
        calLink={eventPath}
        config={{ theme: 'light', layout: 'month_view' }}
        style={{ width: '100%', height: '100%', overflow: 'auto' }}
      /> : <Loading/>}
      <p className="contact-schedule__fallback">
        <SiteText id="80faef5b1d8d" value={"Having trouble loading the calendar?"} source="components/contact/BookingCalendar.tsx"/><SiteText id="f4d761cdafdc" value={' '} source="components/contact/BookingCalendar.tsx"/>
        <a href={`https://cal.com/${eventPath}`} target="_blank" rel="noopener noreferrer" data-studio-id={studioBookingKey} data-studio-kind="link"><SiteText id="fc6a16fcf3a4" value="Open booking page" source="components/contact/BookingCalendar.tsx"/></a>
      </p>
    </div>
  )
}
