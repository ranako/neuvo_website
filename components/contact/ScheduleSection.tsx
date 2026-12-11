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
        <p className="contact-schedule__label">02 / A little face time</p>
        <h2 id="schedule-heading">Make room for<br /><em>a conversation.</em></h2>
        <p>Pick a time. Bring your ideas. Let&rsquo;s talk about what comes next.</p>
      </header>
      {valid ? <BookingCalendar eventPath={eventPath} /> : (
        <div className="contact-schedule__pending">
          <span className="contact-schedule__icon" aria-hidden="true"><CalendarDays size={32} strokeWidth={1.5} /></span>
          <h3>A conversation worth making time for.</h3>
          <p>Online booking is coming soon.<br />For now, email us to arrange a call.</p>
          <a href="mailto:neuvohaus@gmail.com">Arrange a call <ArrowUpRight size={20} aria-hidden="true" /></a>
        </div>
      )}
    </section>
  )
}
