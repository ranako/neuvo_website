import { Reveal, Words } from "./Reveal"
export function Cta() {
  return (
    <Reveal as="section" className="cta section-shell">
      <h2>
        <Words>
          Have <em>Design</em> Project
          <br />
          and need help ?
        </Words>
      </h2>
      <p>
        Let’s turn your ideas into something extraordinary
        <br />
        We’re here to help
      </p>
      <a className="cta__button" href="mailto:neuvohaus@gmail.com">
        Connect Us
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M7 17L17 7M8 7h9v9" />
        </svg>
      </a>
    </Reveal>
  )
}
