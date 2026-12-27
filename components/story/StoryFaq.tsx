'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useStableFaqHeight } from '@/components/ui/useStableFaqHeight'
import { ArrowUpRight } from 'lucide-react'
import { SiteText, SiteElement, useSiteCollections } from '@/components/studio/SiteContent'
import { collectionDefaults } from '@/lib/studio/collections'
import { StoryReveal } from './StoryReveal'

const source = 'components/story/StoryFaq.tsx'

export function StoryFaq() {
  const questions = (useSiteCollections()?.faqs ?? collectionDefaults.faqs)
    .filter(faq => !faq.archived && faq.pages.includes('/our-story'))
  const [open, setOpen] = useState<number | null>(0)
  const list = useStableFaqHeight(questions.length)
  return (
    <section id="story-faq" className="story-faq" aria-label="Questions and contact">
      <div className="story-faq-inner">
        {questions.length > 0 && (
          <div className="story-faq-questions">
            <StoryReveal className="story-faq-heading">
              <h2 id="story-faq-title">
                <SiteText id="2fb2bb855fc0" value="Before" source={source} />{' '}
                <em><SiteText id="9e1543d0753e" value="we begin." source={source} /></em>
              </h2>
              <p className="story-faq-intro"><SiteText id="ca4578b5cf6a" value="A few things worth knowing about the way we think and work." source={source} /></p>
            </StoryReveal>
            <div className="story-faq-list" ref={list}>
              {questions.map((item, index) => (
                <div className="story-faq-item" key={item.id} data-open={open === index}>
                  <button type="button" className="story-faq-question" data-faq-header id={`story-question-${index}`} aria-controls={`story-answer-${index}`} aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>
                    <span className="story-faq-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <span><SiteText id="992ce6e2a92a" value={item.question} source={source} /></span>
                    <span className="story-faq-plus" aria-hidden="true" />
                  </button>
                  <div className="story-faq-answer" id={`story-answer-${index}`} role="region" aria-labelledby={`story-question-${index}`} aria-hidden={open !== index}><div><p data-faq-measure><SiteText id="e38a65e7b4e6" value={item.answer} source={source} /></p></div></div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="story-faq-contact">
          <p>
            <SiteText id="2e9534115f3c" value="Have something" source={source} /><br />
            <SiteText id="bb7c81182211" value="on your mind?" source={source} />
          </p>
          <SiteElement component={Link} cmsId="25289e453720" cmsSource={source} href="/contact">
            <SiteText id="11186edea710" value="Let’s talk " source={source} />
            <ArrowUpRight strokeWidth={1.25} aria-hidden="true" />
          </SiteElement>
        </div>
      </div>
    </section>
  )
}
