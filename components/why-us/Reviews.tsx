import { useEffect, useState } from "react"
import { reviews } from "./data"
import { prefersReducedMotion } from "./hooks"
import { Reveal, Words } from "./Reveal"

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)

export function Reviews() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = reviews.length

  const go = (next: number) => setIndex((next + count) % count)

  useEffect(() => {
    if (paused || prefersReducedMotion()) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 7000)
    return () => window.clearInterval(id)
  }, [paused, count, index])

  return (
    <section className="reviews" id="reviews">
      <Reveal className="reviews__head section-shell">
        <p className="pill">03 Client Reviews</p>
        <h2>
          <Words>
            Proof that we Deliver,
            <br />
            <em>Straight Up</em>
          </Words>
        </h2>
      </Reveal>

      <div
        className="reviews__stage section-shell"
        onBlur={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="reviews__portrait">
          <div className="reviews__tiles" aria-hidden="true">
            {Array.from({ length: 9 }).map((_, i) => (
              <i key={i} />
          ))}
        </div>

          <div className="portrait-stack">
            {reviews.map((r, i) => (
              <div
                className={`portrait ${i === index ? "is-active" : ""} ${
                  i < index ? "is-before" : ""
                }`}
                key={i}
              >
                {r.image ? (
                  <img alt={r.name} draggable={false} src={r.image} />
                ) : (
                  <span>{initials(r.name)}</span>
                )}
              </div>
            ))}
          </div>
          <div className="dots" role="tablist" aria-label="Choose review">
            {reviews.map((r, i) => (
              <button
                aria-label={`Review ${i + 1}`}
                aria-selected={i === index}
                className={i === index ? "is-active" : ""}
                key={i}
                onClick={() => setIndex(i)}
                role="tab"
                type="button"
              />
            ))}
          </div>
        </div>

        <div className="reviews__copy">
          <svg aria-hidden="true" className="quote-mark" viewBox="0 0 48 40">
            <path d="M0 40V24C0 10 8 2 21 0l1 5C14 7 10 12 10 19h11v21H0Zm27 0V24C27 10 35 2 48 0l1 5c-8 2-12 7-12 14h11v21H27Z" />
          </svg>
          <div className="quote-stack" aria-live="polite">
            {reviews.map((r, i) => (
              <figure
                className={`quote ${i === index ? "is-active" : ""} ${
                  i < index ? "is-before" : ""
                }`}
                key={i}
              >
                <blockquote>{r.quote}</blockquote>
                <figcaption>
                  <b>{r.name}</b>
                  <span>{r.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="arrows">
            <button
              aria-label="Previous review"
              onClick={() => go(index - 1)}
              type="button"
            >
              <svg viewBox="0 0 24 24">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              aria-label="Next review"
              onClick={() => go(index + 1)}
              type="button"
            >
              <svg viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
