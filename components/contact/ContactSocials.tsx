import Image from 'next/image'
import { Linkedin } from 'lucide-react'

const socials = [
  { name: 'Instagram', image: 'instagram', width: 500, height: 500, href: 'https://www.instagram.com/neuvohaus/' },
  { name: 'Discord', image: 'discord', width: 500, height: 500, href: '' },
  { name: 'WhatsApp', image: 'whatsapp', width: 375, height: 666, href: '' },
]

export function ContactSocials() {
  return (
    <section className="contact-socials" id="socials" aria-labelledby="contact-socials-heading">
      <div className="contact-socials__intro">
        <p className="contact-schedule__label">03 Social</p>
        <h2 id="contact-socials-heading">A little more<br /><em>Neuvo.</em></h2>
        <p>Follow the work, the ideas, and everything in between.</p>
      </div>
      <div className="contact-socials__sculptures" aria-label="Neuvo social channels">
        {socials.map(social => {
          const art = <Image src={`/images/contact/socials/${social.image}.png`} alt="" width={social.width} height={social.height} sizes="(max-width: 767px) 150px, 200px" />
          const className = `contact-socials__sculpture contact-socials__sculpture--${social.image}`
          return social.href ? (
            <a key={social.name} className={className} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.name} (opens in a new tab)`}>{art}</a>
          ) : (
            <span key={social.name} className={className} role="img" aria-label={`${social.name}: link coming soon`} title={`${social.name} link coming soon`}>{art}</span>
          )
        })}
        <a className="contact-socials__sculpture contact-socials__sculpture--linkedin" href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)">
          <Linkedin size={72} strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
