'use client'

import { ArrowUpRight } from 'lucide-react'
import { FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import { SiteText, useStudioSocialLinks } from '@/components/studio/SiteContent'
import { contactLinkSource as source } from '@/lib/studio/site-links'

const labels = ['ed73bd520eec', '4ad095465938', 'contact-social-x-label']
const icons = [FaInstagram, FaLinkedinIn, FaXTwitter]

export function ContactSocials() {
  const profiles = useStudioSocialLinks()

  return (
    <section className="contact-socials" id="socials" aria-labelledby="contact-socials-heading">
      <header className="contact-socials__intro">
        <h2 id="contact-socials-heading"><SiteText id="contact-socials-heading" value="Follow us" source={source} /></h2>
        <p><SiteText id="contact-socials-description" value="See what we’re making and what goes into it." source={source} /></p>
      </header>
      <ul className="contact-socials__links">
        {profiles.map((profile,index) => {
          const Icon = icons[index]
          const href = profile.href || (profile.label === 'Twitter' ? 'https://x.com/search?q=Neuvo%20Haus&f=user' : '')
          return href && <li key={profile.id}>
            <a href={href} target="_blank" rel="noopener noreferrer" data-studio-id={profile.id} data-studio-kind="link">
              <Icon className="contact-socials__icon" aria-hidden="true" />
              <span><SiteText id={labels[index]} value={profile.label} source={source} /></span>
              <ArrowUpRight className="contact-socials__arrow" size={21} aria-hidden="true" />
              <span className="sr-only">{profile.href ? ' (opens in a new tab)' : ' (search for Neuvo Haus in a new tab)'}</span>
            </a>
          </li>
        })}
      </ul>
    </section>
  )
}
