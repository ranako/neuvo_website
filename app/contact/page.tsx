import { FOOTER_EMAIL } from '@/lib/footer'
import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { ScheduleSection } from '@/components/contact/ScheduleSection'
import { ContactFaq } from '@/components/contact/ContactFaq'
import { ContactMessage } from '@/components/contact/ContactMessage'
import './contact.css'
import { ContactHeroMark, ContactPageMotion } from '@/components/contact/ContactPageMotion'
import './contact-redesign.css'

export const generateMetadata=()=>knownPageMetadata('/contact')

export default function ContactPage() {
  return (
    <><PageStructuredData path="/contact" {...pageSearch['/contact']} type="ContactPage"/>
    <ContactPageMotion>
    <div className="contact-page contact-page--renewed">
      <section className="contact-hero" aria-labelledby="contact-heading">
        <header className="contact-hero__header">
          <SiteElement component={Link} cmsId="31680d2a59b0" cmsSource="app/contact/page.tsx" href="/" aria-label="Neuvo Haus home">
            <SiteElement component={Image} cmsId="18f25dc85e86" cmsSource="app/contact/page.tsx" src="/images/contact/neuvo-logo.svg" alt="Neuvo Haus" width={140} height={42} priority />
          </SiteElement>
          <SiteElement component={"a"} cmsId="d1b083fc23a1" cmsSource="app/contact/page.tsx" className="contact-hero__social" href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer">
            <SiteText id="fd9b4637eafb" value={"LinkedIn "} source="app/contact/page.tsx"/><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </SiteElement>
        </header>
        <div className="contact-hero__content">
          <p className="contact-hero__kicker"><SiteText id="60b9074e16c1" value={"Contact / Neuvo Haus"} source="app/contact/page.tsx"/></p>
          <h1 id="contact-heading"><SiteText id="9840be271f62" value={"Good things start"} source="app/contact/page.tsx"/><br /><SiteText id="d117d51926a2" value={"with a "} source="app/contact/page.tsx"/><em><SiteText id="fada4dfc2f27" value={"conversation."} source="app/contact/page.tsx"/></em></h1>
          <p><SiteText id="ba548cd9915d" value={"A first thought. A new direction. Something ready to take shape."} source="app/contact/page.tsx"/><br /><SiteText id="107104058e47" value={"We’d like to hear it."} source="app/contact/page.tsx"/></p>
          <SiteElement component={"a"} cmsId="3fc8539de619" cmsSource="app/contact/page.tsx" className="contact-hero__email" href={`mailto:${FOOTER_EMAIL}`}>
            <span><SiteText id="433bc7370036" value={FOOTER_EMAIL} source="app/contact/page.tsx"/></span>
            <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
          </SiteElement>
        </div>
        <ContactHeroMark />
        <nav className="contact-hero__directory" aria-label="Ways to connect">
          <SiteElement component={"a"} cmsId="830d18dac760" cmsSource="app/contact/page.tsx" href="#message"><span><SiteText id="97a1d686c3ad" value={"01 / Put it into words"} source="app/contact/page.tsx"/></span><SiteText id="93510be2f0b2" value={"Write to us "} source="app/contact/page.tsx"/><ArrowUpRight size={20} aria-hidden="true" /></SiteElement>
          <SiteElement component={"a"} cmsId="4a15b6e8a6fe" cmsSource="app/contact/page.tsx" href="#schedule"><span><SiteText id="3fdcb9627bb0" value={"02 / Make a little time"} source="app/contact/page.tsx"/></span><SiteText id="1f5b83ff1266" value={"Book a conversation "} source="app/contact/page.tsx"/><ArrowUpRight size={20} aria-hidden="true" /></SiteElement>
          <SiteElement component={"a"} cmsId="ee833dc35cea" cmsSource="app/contact/page.tsx" href="#faq"><span><SiteText id="9b8fe68fe629" value={"03 / Before we begin"} source="app/contact/page.tsx"/></span><SiteText id="b9d9ab1afb4d" value={"A few answers "} source="app/contact/page.tsx"/><ArrowUpRight size={20} aria-hidden="true" /></SiteElement>
        </nav>
      </section>
      <div className="contact-sections">
      <ContactMessage />
      <ScheduleSection />
      <ContactFaq />
      </div>
    </div>
    </ContactPageMotion>
  </>
  )
}
