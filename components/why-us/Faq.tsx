import { useState } from "react"
import Link from "next/link"
import { faqs } from "./data"
import "./faq-studio.css"

const questions = ["What problem does Neuvo solve?", "Why choose Neuvo over a traditional agency?", "How does a new project begin?", "What makes Neuvo’s work different?", "Why Neuvo?"]

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return <section className="faq section-shell faq-studio" id="faq" aria-labelledby="why-faq-title">
    <div className="faq-studio__intro">
      <p className="faq-studio__eyebrow">04 / A little more clarity</p>
      <h2 id="why-faq-title">Good questions.<br /><span>Clear answers.</span></h2>
      <p>A few things worth knowing before we make something together.</p>
      <Link href="/contact" className="faq-studio__contact">Have something else in mind? <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="faq-studio__ledger">
      {faqs.map((faq, i) => <div className="faq-studio__item" data-open={open === i} key={faq.q}>
        <button type="button" id={`why-faq-${i}`} aria-expanded={open === i} aria-controls={`why-answer-${i}`} onClick={() => setOpen(open === i ? null : i)}>
          <span className="faq-studio__number">0{i + 1}</span><span>{questions[i]}</span><i aria-hidden="true" />
        </button>
        <div className="faq-studio__answer" id={`why-answer-${i}`} role="region" aria-labelledby={`why-faq-${i}`} aria-hidden={open !== i}>
          <div><p>{faq.a}</p></div>
        </div>
      </div>)}
      <p className="faq-studio__note">Every project starts with a conversation.</p>
    </div>
  </section>
}
