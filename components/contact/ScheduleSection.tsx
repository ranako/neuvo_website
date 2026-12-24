
"use client"

import { SiteText, SiteElement, useSiteLink } from '@/components/studio/SiteContent'
import { ArrowUpRight, CalendarDays } from 'lucide-react'
import { BookingCalendar } from './BookingCalendar'
import { calendarEventPath, studioBookingKey } from '@/lib/studio/site-links'

export function ScheduleSection({defaultEvent}:{defaultEvent:string}) {
  const configured = useSiteLink(studioBookingKey,'components/contact/ScheduleSection.tsx','Cal.com event URL')
  const eventPath = calendarEventPath(configured) || calendarEventPath(defaultEvent)

  return (
    <section className="contact-schedule" id="schedule" aria-labelledby="schedule-heading">
      <header className="contact-schedule__heading">
        <p className="contact-schedule__label"><SiteText id="98f355e592ad" value={"02 / A little face time"} source="components/contact/ScheduleSection.tsx"/></p>
        <h2 id="schedule-heading"><SiteText id="91b1ba66f3ea" value={"Make room for"} source="components/contact/ScheduleSection.tsx"/><br /><em><SiteText id="43cc140a5c49" value={"a conversation."} source="components/contact/ScheduleSection.tsx"/></em></h2>
        <p><SiteText id="7b8b6c1048df" value={"Pick a time. Bring your ideas. Let’s talk about what comes next."} source="components/contact/ScheduleSection.tsx"/></p>
      </header>
      {eventPath ? <BookingCalendar key={eventPath} eventPath={eventPath} /> : (
        <div className="contact-schedule__pending">
          <span className="contact-schedule__icon" aria-hidden="true"><CalendarDays size={32} strokeWidth={1.5} /></span>
          <h3><SiteText id="5a226da3ab84" value={"A conversation worth making time for."} source="components/contact/ScheduleSection.tsx"/></h3>
          <p><SiteText id="9eeef30ba013" value={"Online booking is coming soon."} source="components/contact/ScheduleSection.tsx"/><br /><SiteText id="1d02ddc3ca74" value={"Use the contact form to arrange a call."} source="components/contact/ScheduleSection.tsx"/></p>
          <SiteElement component={"a"} cmsId="dac046eeefb3" cmsSource="components/contact/ScheduleSection.tsx" href="#message"><SiteText id="3b82c3faa5c3" value={"Arrange a call "} source="components/contact/ScheduleSection.tsx"/><ArrowUpRight size={20} aria-hidden="true" /></SiteElement>
        </div>
      )}
    </section>
  )
}
