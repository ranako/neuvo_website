import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { ScheduleSection } from '@/components/contact/ScheduleSection'
import { ContactFaq } from '@/components/contact/ContactFaq'
import { ContactMessage } from '@/components/contact/ContactMessage'
import './contact.css'
import { ContactHeroMark, ContactPageMotion } from '@/components/contact/ContactPageMotion'
import './contact-redesign.css'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Start a conversation with Neuvo Haus about your next project.',
}

export default function ContactPage() {
  return (
    <ContactPageMotion>
    <div className="contact-page contact-page--renewed">
      <section className="contact-hero" aria-labelledby="contact-heading">
        <header className="contact-hero__header">
          <Link href="/" aria-label="Neuvo Haus home">
            <Image src="/images/contact/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority />
          </Link>
          <a className="contact-hero__social" href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </header>
        <div className="contact-hero__content">
          <p className="contact-hero__kicker">Contact / Neuvo Haus</p>
          <h1 id="contact-heading">Good things start<br />with a <em>conversation.</em></h1>
          <p>A first thought. A new direction. Something ready to take shape.<br />We&rsquo;d like to hear it.</p>
          <a className="contact-hero__email" href="mailto:neuvohaus@gmail.com">
            <span>neuvohaus@gmail.com</span>
            <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
        <ContactHeroMark />
        <nav className="contact-hero__directory" aria-label="Ways to connect">
          <a href="#message"><span>01 / Put it into words</span>Write to us <ArrowUpRight size={20} aria-hidden="true" /></a>
          <a href="#schedule"><span>02 / Make a little time</span>Book a conversation <ArrowUpRight size={20} aria-hidden="true" /></a>
          <a href="#faq"><span>03 / Before we begin</span>A few answers <ArrowUpRight size={20} aria-hidden="true" /></a>
        </nav>
      </section>
      <div className="contact-sections">
      <ContactMessage />
      <ScheduleSection />
      <ContactFaq />
      </div>
    </div>
    </ContactPageMotion>
  )
}
