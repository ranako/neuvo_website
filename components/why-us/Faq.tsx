'use client'
import { useSiteCollections } from '@/components/studio/SiteContent'
import { collectionDefaults } from '@/lib/studio/collections'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { useState } from "react"
import Link from "next/link"

import { useStableFaqHeight } from "@/components/ui/useStableFaqHeight"
import "./faq-studio.css"

export function Faq() {
  const questions = (useSiteCollections()?.faqs ?? collectionDefaults.faqs).filter(faq => !faq.archived && faq.pages.includes('/why-us'))
  const list = useStableFaqHeight(questions.length)
  const [open, setOpen] = useState<number | null>(0)
  return <section className="faq section-shell faq-studio" id="faq" aria-labelledby="why-faq-title">
    <div className="faq-studio__intro">
      <p className="faq-studio__eyebrow"><SiteText id="388739b5dc5a" value={"04 / A little more clarity"} source="components/why-us/Faq.tsx"/></p>
      <h2 id="why-faq-title"><SiteText id="a85f9fd9745a" value={"Good questions."} source="components/why-us/Faq.tsx"/><br /><span><SiteText id="38a166c93541" value={"Clear answers."} source="components/why-us/Faq.tsx"/></span></h2>
      <p><SiteText id="53f763cc74a7" value={"A few things worth knowing before we make something together."} source="components/why-us/Faq.tsx"/></p>
      <SiteElement component={Link} cmsId="bcd17e857c29" cmsSource="components/why-us/Faq.tsx" href="/contact" className="faq-studio__contact"><SiteText id="48cd86f9687c" value={"Have something else in mind? "} source="components/why-us/Faq.tsx"/><span aria-hidden="true"><SiteText id="db6288beca38" value={"↗"} source="components/why-us/Faq.tsx"/></span></SiteElement>
    </div>
    <div className="faq-studio__ledger" ref={list}>
      {questions.map((faq, i) => <div className="faq-studio__item" data-open={open === i} key={faq.id}>
        <button type="button" data-faq-header id={`why-faq-${i}`} aria-expanded={open === i} aria-controls={`why-answer-${i}`} onClick={() => setOpen(open === i ? null : i)}>
          <span className="faq-studio__number"><SiteText id="eeb5403b8947" value={"0"} source="components/why-us/Faq.tsx"/>{i + 1}</span><span><SiteText id="a8eb9327faeb" value={faq.question} source="components/why-us/Faq.tsx"/></span><i aria-hidden="true" />
        </button>
        <div className="faq-studio__answer" id={`why-answer-${i}`} role="region" aria-labelledby={`why-faq-${i}`} aria-hidden={open !== i}>
          <div><p data-faq-measure><SiteText id="4c305c90aa18" value={faq.answer} source="components/why-us/Faq.tsx"/></p></div>
        </div>
      </div>)}
      <p data-faq-note className="faq-studio__note"><SiteText id="617d59336a02" value={"Every project starts with a conversation."} source="components/why-us/Faq.tsx"/></p>
    </div>
  </section>
}
