'use client'

import { ArrowUpRight } from 'lucide-react'
import { SiteText, useStudioEmail, useStudioSocialLinks } from '@/components/studio/SiteContent'
import { studioEmailKey } from '@/lib/studio/site-links'
import { FOOTER_EMAIL } from '@/lib/footer'

export function ContactHeroSocial() {
 const linkedIn = useStudioSocialLinks().find(profile => profile.label === 'LinkedIn')
 if (!linkedIn?.href) return null
 return <a className="contact-hero__social" href={linkedIn.href} target="_blank" rel="noopener noreferrer" data-studio-id={linkedIn.id} data-studio-kind="link">
  <SiteText id="fd9b4637eafb" value="LinkedIn " source="app/contact/page.tsx" /><ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
 </a>
}

export function ContactHeroEmail() {
 const email = useStudioEmail()
 return <a className="contact-hero__email" href={`mailto:${email}`} data-studio-id={studioEmailKey} data-studio-kind="link">
  <span>{email === FOOTER_EMAIL ? <SiteText id="433bc7370036" value={email} source="app/contact/page.tsx" /> : email}</span>
  <ArrowUpRight size={22} strokeWidth={1.5} aria-hidden="true" />
 </a>
}
