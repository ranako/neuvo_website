"use client"
import { useSiteCollections } from '@/components/studio/SiteContent'
import { collectionDefaults } from '@/lib/studio/collections'

import { FOOTER_EMAIL } from '@/lib/footer'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'




export function ContactFaq() {
  const questions = (useSiteCollections()?.faqs ?? collectionDefaults.faqs).filter(faq => !faq.archived && faq.pages.includes('/contact'))
  return (
    <section className="contact-faq" id="faq" aria-labelledby="contact-faq-heading"
      onClickCapture={(event) => {
        // Native disclosure stays accessible; keyboard activation skips motion.
        if ((event.target as HTMLElement).closest('summary')) {
          event.currentTarget.dataset.instant = String(event.detail === 0)
        }
      }}
    >
      <header className="contact-faq__heading">
        <p className="contact-schedule__label"><SiteText id="f0cc386b02c2" value={"03 / Before we begin"} source="components/contact/ContactFaq.tsx"/></p>
        <h2 id="contact-faq-heading"><SiteText id="0eae7912738a" value={"A little"} source="components/contact/ContactFaq.tsx"/><br /><em><SiteText id="41637a1cd8d4" value={"more clarity."} source="components/contact/ContactFaq.tsx"/></em></h2>
      </header>
      <div className="contact-faq__list">
        {questions.map((faq, index) => (
          <details className="contact-faq__item" name="contact-questions" key={faq.id} open={index === 0}>
            <summary>
              <span><SiteText id="241e3968fef3" value={faq.question} source="components/contact/ContactFaq.tsx"/></span>
              <span className="contact-faq__toggle" aria-hidden="true" />
            </summary>
            <div className="contact-faq__answer">
              <p><SiteText id="34f673d88ab2" value={faq.answer} source="components/contact/ContactFaq.tsx"/></p>
            </div>
          </details>
        ))}
      </div>
      <div className="contact-faq__ask">
        <h3><SiteText id="633290e86b05" value={"Have another question?"} source="components/contact/ContactFaq.tsx"/></h3>
        <SiteElement component={"a"} cmsId="d956147e9e8a" cmsSource="components/contact/ContactFaq.tsx" href={`mailto:${FOOTER_EMAIL}`}><SiteText id="e701f83cc909" value={"Ask us"} source="components/contact/ContactFaq.tsx"/></SiteElement>
      </div>
    </section>
  )
}
