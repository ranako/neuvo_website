import { ArrowUpRight, Instagram, Linkedin } from 'lucide-react'

export function ContactSocials() {
  return <section className="contact-socials" id="socials" aria-labelledby="contact-socials-heading">
    <div className="contact-socials__intro">
      <p className="contact-schedule__label">04 / Beyond the inbox</p>
      <h2 id="contact-socials-heading">Keep in<br /><em>good company.</em></h2>
      <p>Follow the work, the ideas, and everything in between.</p>
    </div>
    <div className="contact-socials__links">
      <a href="https://www.instagram.com/neuvohaus/" target="_blank" rel="noopener noreferrer"><Instagram size={24} strokeWidth={1.5} aria-hidden="true" />Instagram<ArrowUpRight size={24} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
      <a href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer"><Linkedin size={24} strokeWidth={1.5} aria-hidden="true" />LinkedIn<ArrowUpRight size={24} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
    </div>
  </section>
}
