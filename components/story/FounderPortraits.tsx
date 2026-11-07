'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Caveat } from 'next/font/google'
import { BehanceLogo, GithubLogo, LinkedinLogo } from '@phosphor-icons/react'

const founders = [
  { name: 'Niloy Das', role: 'Creative direction', image: 'left', socials: [{ name: 'Behance', icon: BehanceLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
  { name: 'Rana Shivam Raj', role: 'Technology', image: 'center', socials: [{ name: 'GitHub', icon: GithubLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
  { name: 'Kenil Patel', role: 'Operations', image: 'right', socials: [{ name: 'Behance', icon: BehanceLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
]

const handwriting = Caveat({ subsets: ['latin'], weight: '500', display: 'swap' })

export function FounderPortraits() {
  const [active, setActive] = useState<string | null>(null)
  return (
    <div className="founder-portraits">
      <p className={`founder-portrait-note ${handwriting.className}`}><span>Different<br />Thinking</span><br />Better<br />outcomes.</p>
      {founders.map(founder => (
        <figure className={`founder-portrait founder-portrait-${founder.image}`} key={founder.name} data-active={active === founder.name}>
          <div className="founder-portrait-media">
            <Image src={`/images/story/figma/story-portrait-${founder.image}.png`} alt={founder.name} fill sizes="(max-width: 767px) 35vw, 30vw" />
            <button className="founder-portrait-trigger" type="button" aria-label={`Show ${founder.name}’s social profiles`} aria-expanded={active === founder.name} aria-controls={`founder-socials-${founder.image}`} onClick={() => setActive(active === founder.name ? null : founder.name)} />
            <div className="founder-portrait-socials" id={`founder-socials-${founder.image}`}>
              {founder.socials.map(({ name, icon: Icon }) => (
                // Profile destinations intentionally blank until supplied by the founders.
                <span className="founder-social-placeholder" key={name} aria-label={`${founder.name} on ${name}, link coming soon`} title="Profile link coming soon">
                  <Icon size={24} weight="regular" aria-hidden="true" /><span>{name}</span>
                </span>
              ))}
            </div>
          </div>
          <figcaption><span>{founder.name}</span><span>{founder.role}</span></figcaption>
        </figure>
      ))}
    </div>
  )
}
