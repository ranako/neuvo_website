"use client"

import { faqs } from '@/components/why-us/data'

const questions = [
  'What problem does Neuvo solve?',
  'Why choose Neuvo over a traditional agency?',
  'How does Neuvo approach a new project?',
  'What makes your work different?',
  'Why Neuvo?',
]

export function ContactFaq() {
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
        <p className="contact-schedule__label">02 FAQ</p>
        <h2 id="contact-faq-heading">Common questions.<br /><em>The Neuvo point of view.</em></h2>
      </header>
      <div className="contact-faq__list">
        {faqs.map((faq, index) => (
          <details className="contact-faq__item" name="contact-questions" key={faq.q} open={index === 0}>
            <summary>
              <span>{questions[index]}</span>
              <span className="contact-faq__toggle" aria-hidden="true" />
            </summary>
            <div className="contact-faq__answer">
              <p>{faq.a.replace(/[\u2014\u2013]/g, ', ')}</p>
            </div>
          </details>
        ))}
      </div>
      <div className="contact-faq__ask">
        <h3>Have another question?</h3>
        <a href="mailto:neuvohaus@gmail.com">Ask us</a>
      </div>
    </section>
  )
}
