import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { ScheduleSection } from '@/components/contact/ScheduleSection'
import { ContactFaq } from '@/components/contact/ContactFaq'
import { ContactSocials } from '@/components/contact/ContactSocials'
import { ContactMessage } from '@/components/contact/ContactMessage'
import './contact.css'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Start a conversation with Neuvo Haus about your next project.',
}

export default function ContactPage() {
  return (
    <div className="contact-page">
      <section className="contact-hero" aria-labelledby="contact-heading">
        <header className="contact-hero__header">
          <Link href="/" aria-label="Neuvo Haus home">
            <img src="/images/contact/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} />
          </Link>
          <a className="contact-hero__social" href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </header>
        <div className="contact-hero__dots" aria-hidden="true" />
        <div className="contact-hero__content">
          <h1 id="contact-heading">You have an idea.<br /><em>We should talk.</em></h1>
          <p>From the first thought to the final detail.<br />Let&rsquo;s make something worth putting out there.</p>
          <a className="contact-hero__email" href="mailto:neuvohaus@gmail.com">
            <span>neuvohaus@gmail.com</span>
            <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </section>
      <ScheduleSection />
      <ContactMessage />
      <ContactFaq />
      <ContactSocials />
    </div>
  )
}
