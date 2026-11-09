"use client"

import dynamic from 'next/dynamic'

const Cal = dynamic(() => import('@calcom/embed-react'), {
  ssr: false,
  loading: () => <div className="contact-schedule__loading" role="status">Loading available times...</div>,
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
        Having trouble loading the calendar?{' '}
        <a href={`https://cal.com/${eventPath}`} target="_blank" rel="noopener noreferrer">Open booking page</a>
      </p>
    </div>
  )
}
