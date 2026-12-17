'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useState } from 'react'
import Image from 'next/image'
import { Caveat } from 'next/font/google'
import { BehanceLogo, GithubLogo, LinkedinLogo } from '@phosphor-icons/react'

const founders = [
  { name: 'Niloy Das', role: 'CEO', image: 'left', socials: [{ name: 'Behance', icon: BehanceLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
  { name: 'Rajesh Sah', mediaKey: 'Rana Shivam Raj', role: 'CTO', image: 'center', socials: [{ name: 'GitHub', icon: GithubLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
  { name: 'Kenil Patel', role: 'COO', image: 'right', socials: [{ name: 'Behance', icon: BehanceLogo }, { name: 'LinkedIn', icon: LinkedinLogo }] },
]

const handwriting = Caveat({ subsets: ['latin'], weight: '500', display: 'swap' })

export function FounderPortraits() {
  const [active, setActive] = useState<string | null>(null)
  return (
    <div className="founder-portraits">
      <p className={`founder-portrait-note ${handwriting.className}`}><span><SiteText id="cf184148ed04" value={"Different"} source="components/story/FounderPortraits.tsx"/><br /><SiteText id="969fa8979218" value={"Thinking"} source="components/story/FounderPortraits.tsx"/></span><br /><SiteText id="d26d388286ec" value={"Better"} source="components/story/FounderPortraits.tsx"/><br /><SiteText id="f13569aa0292" value={"outcomes."} source="components/story/FounderPortraits.tsx"/></p>
      {founders.map(founder => (
        <figure className={`founder-portrait founder-portrait-${founder.image}`} key={founder.name} data-active={active === founder.name} data-role={founder.role}>
          <div className="founder-portrait-media">
            <SiteElement cmsInstance={founder.mediaKey ?? founder.name} component={Image} cmsId="959e52b73360" cmsSource="components/story/FounderPortraits.tsx" src={`/images/story/figma/story-portrait-${founder.image}.png`} alt={founder.name} fill sizes="(max-width: 767px) 35vw, 30vw" />
            <button className="founder-portrait-trigger" type="button" aria-label={`Show ${founder.name}’s social profiles`} aria-expanded={active === founder.name} aria-controls={`founder-socials-${founder.image}`} onClick={() => setActive(active === founder.name ? null : founder.name)} />
            <div className="founder-portrait-socials" id={`founder-socials-${founder.image}`}>
              {founder.socials.map(({ name, icon: Icon }) => (
                // Profile destinations intentionally blank until supplied by the founders.
                <span className="founder-social-placeholder" key={name} aria-label={`${founder.name} on ${name}, link coming soon`} title="Profile link coming soon">
                  <Icon size={24} weight="regular" aria-hidden="true" /><span><SiteText id="f9b41d3a0c62" value={name} source="components/story/FounderPortraits.tsx"/></span>
                </span>
              ))}
            </div>
          </div>
          <figcaption><span><SiteText id="28252a644ee0" value={founder.name} source="components/story/FounderPortraits.tsx"/></span><span><SiteText id="85fce90aa45f" value={founder.role} source="components/story/FounderPortraits.tsx"/></span></figcaption>
        </figure>
      ))}
    </div>
  )
}
