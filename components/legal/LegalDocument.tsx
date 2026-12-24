'use client'

import { FOOTER_EMAIL } from '@/lib/footer'
import legalContent from '@/lib/legal-content.json'
import { SiteText, useStudioEmail } from '@/components/studio/SiteContent'
import { studioEmailKey } from '@/lib/studio/site-links'
import '@/app/legal.css'

/** Content copied from the owner's previous website, without rewriting clauses. */
export function LegalDocument({kind}:{kind:keyof typeof legalContent}){
  const content=legalContent[kind]
  const email=useStudioEmail()
  const source='components/legal/LegalDocument.tsx'
  const prefix=`legal-${kind}`
  return <article className="legal-document">
    <p><SiteText id="legal-documents-label" value="Neuvo documents" source={source}/></p>
    <h1><SiteText id={`${prefix}-title`} value={content.title} source={source}/></h1>
    <p><SiteText id={`${prefix}-effective`} value={content.effective} source={source}/></p>
    {content.introduction.map((text,index)=><p key={index}><SiteText id={`${prefix}-intro-${index}`} value={text} source={source}/></p>)}
    {content.sections.map(section=><section key={section.number} aria-labelledby={`legal-${section.number}`}>
      <h2 id={`legal-${section.number}`}>{section.number} <SiteText id={`${prefix}-${section.number}-heading`} value={section.title} source={source}/></h2>
      {section.paragraphs.map((text,index)=><p key={index} style={{whiteSpace:'pre-line'}}>{text.split(/(\S+@\S+)/).map((part,i)=>part===FOOTER_EMAIL
       ? <a key={i} href={`mailto:${email}`} data-studio-id={studioEmailKey} data-studio-kind="link">{email}</a>
       : <SiteText key={i} id={`${prefix}-${section.number}-${index}-${i}`} value={part} source={source}/>)}</p>)}
    </section>)}
  </article>
}
