import { useState } from "react"
import { discoveryArt, services } from "./data"
import { Reveal, Words } from "./Reveal"

export function Process() {
  const [open, setOpen] = useState(0)

  return (
    <section className="process section-shell" id="approach">
      <Reveal className="process__intro">
        <Words as="p" className="process__script">What we do</Words>
        <h2>
          <Words delay={200}>Different</Words>
        </h2>
        <p className="process__lead">
          At Neuvo Haus, we combine strategy, creativity, design, and
          technology to create thoughtful digital experiences. Our approach
          focuses on understanding challenges, exploring possibilities, and
          delivering solutions that create real value. From the first idea to
          final execution, we believe in purposeful design, smart development,
          and work that makes a difference.
        </p>
      </Reveal>

      <div className="process__list">
        {services.map((s, i) => {
          const isOpen = open === i
          return (
            <div
              className={`process-row ${isOpen ? "is-open" : ""}`}
              key={s.number}
              onPointerEnter={(e) => {
                // Mouse hover opens the row; touch still uses tap.
                if (e.pointerType === "mouse") setOpen(i)
              }}
            >
              <button
                aria-controls={`process-panel-${i}`}
                aria-expanded={isOpen}
                className="process-row__head"
                onClick={() => setOpen(i)}
                type="button"
              >
                <span>
                  {s.number}/ {s.title}
                </span>
                <i aria-hidden="true" className="process-row__icon" />
              </button>
              <div
                className="process-row__panel"
                id={`process-panel-${i}`}
                role="region"
              >
                <div className="process-row__inner">
                  <div className="process-row__copy">
                    <p>{s.first}</p>
                    <p className="is-right">{s.second}</p>
                  </div>
                  <img
                    alt=""
                    className={`process-row__art ${i % 2 ? "is-flipped" : ""}`}
                    loading="lazy"
                    src={discoveryArt}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
