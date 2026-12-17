
import { FOOTER_EMAIL } from '@/lib/footer'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { ArrowUpRight, CalendarDays } from 'lucide-react'
import { BookingCalendar } from './BookingCalendar'

export function ScheduleSection() {
  // Public Cal.com path only, e.g. "studio/intro". No API credentials required.
  const configured = process.env.CALCOM_EVENT_PATH?.trim() || 'neuvo-mrmjbl/schedule-meeting'
  const eventPath = configured.replace(/^https:\/\/(?:app\.)?cal\.com\//, '').replace(/^\/+|\/+$/g, '')
  const valid = /^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)+$/.test(eventPath)

  return (
    <section className="contact-schedule" id="schedule" aria-labelledby="schedule-heading">
      <header className="contact-schedule__heading">
        <p className="contact-schedule__label"><SiteText id="98f355e592ad" value={"02 / A little face time"} source="components/contact/ScheduleSection.tsx"/></p>
        <h2 id="schedule-heading"><SiteText id="91b1ba66f3ea" value={"Make room for"} source="components/contact/ScheduleSection.tsx"/><br /><em><SiteText id="43cc140a5c49" value={"a conversation."} source="components/contact/ScheduleSection.tsx"/></em></h2>
        <p><SiteText id="7b8b6c1048df" value={"Pick a time. Bring your ideas. Let’s talk about what comes next."} source="components/contact/ScheduleSection.tsx"/></p>
      </header>
      {valid ? <BookingCalendar eventPath={eventPath} /> : (
        <div className="contact-schedule__pending">
          <span className="contact-schedule__icon" aria-hidden="true"><CalendarDays size={32} strokeWidth={1.5} /></span>
          <h3><SiteText id="5a226da3ab84" value={"A conversation worth making time for."} source="components/contact/ScheduleSection.tsx"/></h3>
          <p><SiteText id="9eeef30ba013" value={"Online booking is coming soon."} source="components/contact/ScheduleSection.tsx"/><br /><SiteText id="1d02ddc3ca74" value={"For now, email us to arrange a call."} source="components/contact/ScheduleSection.tsx"/></p>
          <SiteElement component={"a"} cmsId="dac046eeefb3" cmsSource="components/contact/ScheduleSection.tsx" href={`mailto:${FOOTER_EMAIL}`}><SiteText id="3b82c3faa5c3" value={"Arrange a call "} source="components/contact/ScheduleSection.tsx"/><ArrowUpRight size={20} aria-hidden="true" /></SiteElement>
        </div>
      )}
    </section>
  )
}
