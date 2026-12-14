
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { ArrowUpRight, Instagram, Linkedin } from 'lucide-react'

export function ContactSocials() {
  return <section className="contact-socials" id="socials" aria-labelledby="contact-socials-heading">
    <div className="contact-socials__intro">
      <p className="contact-schedule__label"><SiteText id="cedb4bd17b71" value={"04 / Beyond the inbox"} source="components/contact/ContactSocials.tsx"/></p>
      <h2 id="contact-socials-heading"><SiteText id="2849421ea486" value={"Keep in"} source="components/contact/ContactSocials.tsx"/><br /><em><SiteText id="dda0e15cc33a" value={"good company."} source="components/contact/ContactSocials.tsx"/></em></h2>
      <p><SiteText id="362d51e2ecb0" value={"Follow the work, the ideas, and everything in between."} source="components/contact/ContactSocials.tsx"/></p>
    </div>
    <div className="contact-socials__links">
      <SiteElement component={"a"} cmsId="bb83df2b89b6" cmsSource="components/contact/ContactSocials.tsx" href="https://www.instagram.com/neuvohaus/" target="_blank" rel="noopener noreferrer"><Instagram size={24} strokeWidth={1.5} aria-hidden="true" /><SiteText id="ed73bd520eec" value={"Instagram"} source="components/contact/ContactSocials.tsx"/><ArrowUpRight size={24} aria-hidden="true" /><span className="sr-only"> <SiteText id="7be8a34c9d7e" value={" (opens in a new tab)"} source="components/contact/ContactSocials.tsx"/></span></SiteElement>
      <SiteElement component={"a"} cmsId="cd9a34e13d9e" cmsSource="components/contact/ContactSocials.tsx" href="https://www.linkedin.com/company/neuvohaus/" target="_blank" rel="noopener noreferrer"><Linkedin size={24} strokeWidth={1.5} aria-hidden="true" /><SiteText id="4ad095465938" value={"LinkedIn"} source="components/contact/ContactSocials.tsx"/><ArrowUpRight size={24} aria-hidden="true" /><span className="sr-only"> <SiteText id="cc1ca7ab7c75" value={" (opens in a new tab)"} source="components/contact/ContactSocials.tsx"/></span></SiteElement>
    </div>
  </section>
}
