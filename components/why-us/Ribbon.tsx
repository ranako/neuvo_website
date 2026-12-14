
import { SiteText } from '@/components/studio/SiteContent'
const words = ["Motion", "Editing", "Motion", "Editing", "Branding", "Design"]

function Star() {
  return (
    <svg aria-hidden="true" className="ribbon__star" viewBox="0 0 40 40">
      <path d="M20 0C21.6 11.3 28.7 18.4 40 20C28.7 21.6 21.6 28.7 20 40C18.4 28.7 11.3 21.6 0 20C11.3 18.4 18.4 11.3 20 0Z" />
    </svg>
  )
}

/** Infinite, seamless marquee. The set is rendered twice and the track slides by exactly half. */
export function Ribbon() {
  return (
    <div
      aria-label="Motion, editing, branding and design"
      className="ribbon"
      role="img"
    >
      <div className="ribbon__track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="ribbon__set" key={copy}>
            {words.map((word, i) => (
              <span className="ribbon__item" key={`${copy}-${i}`}>
                <SiteText id="d325d0429f54" value={word} source="components/why-us/Ribbon.tsx"/>
                <Star />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
