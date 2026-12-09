import { useState } from "react"
import { faqs } from "./data"
import { Reveal, Words } from "./Reveal"

export function Faq() {
  const [open, setOpen] = useState(0)
  const [instant, setInstant] = useState(false)

  return (
    <section className="faq section-shell" id="faq">
      <Reveal className="faq__head">
        <p className="pill">04 FAQ</p>
        <h2>
          <Words>
            The Common
            <br />
            Question Answer With
            <br />
            <em>Neuvo Pov</em>
          </Words>
        </h2>
      </Reveal>

      <div className="faq__list" data-instant={instant || undefined}>
        {faqs.map((f, i) => {
          const isOpen = open === i
          return (
            <div className={`faq-item ${isOpen ? "is-open" : ""}`} key={f.q}>
              <button
                aria-controls={`faq-panel-${i}`}
                aria-expanded={isOpen}
                className="faq-item__head"
                id={`faq-head-${i}`}
                onClick={event => {
                  setInstant(event.detail === 0)
                  setOpen(isOpen ? -1 : i)
                }}
                type="button"
              >
                <b>{String(i + 1).padStart(2, "0")}</b>
                <span>{f.q}</span>
                <i aria-hidden="true" className="faq-item__icon" />
              </button>
              <div
                aria-hidden={!isOpen}
                aria-labelledby={`faq-head-${i}`}
                className="faq-item__panel"
                id={`faq-panel-${i}`}
                role="region"
              >
                <div className="faq-item__inner">
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="faq__ask">
        <h3>Have A Question ??</h3>
        <a href="mailto:neuvohaus@gmail.com">Ask Us</a>
      </div>
    </section>
  )
}
