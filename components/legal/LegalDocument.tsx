import legalContent from '@/lib/legal-content.json'
import '@/app/legal.css'

/** Content copied from the owner's previous website, without rewriting clauses. */
export function LegalDocument({kind}:{kind:keyof typeof legalContent}){
  const content=legalContent[kind]
  return <article className="legal-document">
    <p>Neuvo documents</p><h1>{content.title}</h1><p>{content.effective}</p>
    {content.introduction.map((text,index)=><p key={index}>{text}</p>)}
    {content.sections.map(section=><section key={section.number} aria-labelledby={`legal-${section.number}`}>
      <h2 id={`legal-${section.number}`}>{section.number} {section.title}</h2>
      {section.paragraphs.map((text,index)=><p key={index} style={{whiteSpace:'pre-line'}}>{text.split(/(hey\.neuvo@gmail\.com)/).map((part,i)=>part==='hey.neuvo@gmail.com'?<a key={i} href={`mailto:${part}`}>{part}</a>:part)}</p>)}
    </section>)}
  </article>
}
