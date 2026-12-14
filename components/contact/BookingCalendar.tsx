"use client"
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import dynamic from 'next/dynamic'

const Cal = dynamic(() => import('@calcom/embed-react'), {
  ssr: false,
  loading: () => <div className="contact-schedule__loading" role="status"><SiteText id="948217d57bc9" value={"Loading available times..."} source="components/contact/BookingCalendar.tsx"/></div>,
})

export function BookingCalendar({ eventPath }: { eventPath: string }) {
  return (
    <div className="contact-schedule__calendar">
      <Cal
        namespace="neuvo-contact"
        calLink={eventPath}
        config={{ theme: 'light', layout: 'month_view' }}
        style={{ width: '100%', height: '100%', overflow: 'auto' }}
      />
      <p className="contact-schedule__fallback">
        <SiteText id="80faef5b1d8d" value={"Having trouble loading the calendar?"} source="components/contact/BookingCalendar.tsx"/><SiteText id="f4d761cdafdc" value={' '} source="components/contact/BookingCalendar.tsx"/>
        <SiteElement component={"a"} cmsId="3cdc39e38357" cmsSource="components/contact/BookingCalendar.tsx" href={`https://cal.com/${eventPath}`} target="_blank" rel="noopener noreferrer"><SiteText id="fc6a16fcf3a4" value={"Open booking page"} source="components/contact/BookingCalendar.tsx"/></SiteElement>
      </p>
    </div>
  )
}
