import type { Metadata } from 'next'
import { StoryReveal } from '@/components/story/StoryReveal'
import { FounderPortraits } from '@/components/story/FounderPortraits'
import { FounderHandwriting } from '@/components/story/FounderHandwriting'
import { FounderJourney, FounderPath } from '@/components/story/FounderJourney'
import { StoryExpertise } from '@/components/story/StoryExpertise'
import { StoryHero } from '@/components/story/StoryHero'
import { Manrope } from 'next/font/google'
import { StoryFaq } from '@/components/story/StoryFaq'
import { StoryCursor } from '@/components/story/StoryCursor'
import { StoryFooterBoundary } from '@/components/story/StoryFooterBoundary'
import './story.css'
import './story-redesign.css'
import './founder-flow.css'

const storyFont=Manrope({subsets:['latin'],weight:['400','500','600'],display:'swap',variable:'--font-story'})

export const metadata: Metadata = {
  title: 'Our Story',
}

export default function OurStoryPage() {
  return (
    <>
    <StoryCursor />
    <StoryFooterBoundary />
    <div className={`story-page ${storyFont.variable}`}>
    <StoryHero />
    <FounderJourney>
      <div className="founder-story-inner">
        <StoryReveal className="founder-story-opening">
          <h2 id="story-origin-title">Three minds.<br /><span>One direction.</span></h2>
          <p className="founder-story-intro">Rana Shivam Raj, Niloy Das, and Kenil Patel.<br />The people bringing Neuvo Haus to life.</p>
        </StoryReveal>

        <div className="founder-portrait-chapter"><StoryReveal><FounderPortraits /></StoryReveal></div>
      </div>

      <FounderPath>
       <div className="founder-route-inner">
        <div className="founder-origin-intro">
          <StoryReveal className="founder-origin-title">
            <p className="founder-route-eyebrow">A shared starting point</p>
            <h3><FounderHandwriting kind="origin" /></h3>
          </StoryReveal>
          <span className="founder-route-point" data-story-node="" aria-hidden="true" />
          <StoryReveal className="founder-origin-copy">
           <p>Our early work lived in logos, interfaces, motion, and digital experiences. Across those projects, the same question kept returning: what makes the work mean something?</p>
           <p>For us, the answer is connection. Between what a brand stands for, how it looks, and how it works. That thinking brings our three perspectives together at Neuvo Haus.</p>
          </StoryReveal>
        </div>

        <p className="founder-route-eyebrow founder-route-bridge">Different strengths. A shared standard.</p>
        <ol className="founder-contributions" aria-label="Three perspectives behind Neuvo Haus">
          {[
            { name: 'Rana Shivam Raj', code: 'CTO', discipline: 'Technology', role: 'Co-founder & CTO', focus: 'Making it work.', copy: 'Shivam brings the technical perspective. He builds the systems and technology that turn creative ideas into working digital experiences and help the studio scale.' },
            { name: 'Niloy Das', code: 'CEO', discipline: 'Creative direction', role: 'Co-founder, creative lead & CEO', focus: 'Giving it direction.', copy: 'A designer at heart and a problem solver by instinct, Niloy shapes Neuvo’s creative direction. He connects the idea with its expression, from the first thought to the smallest visual detail.' },
            { name: 'Kenil Patel', code: 'COO', discipline: 'Operations', role: 'Co-founder & COO', focus: 'Moving it forward.', copy: 'Kenil brings structure to the creative process. He turns ideas into plans, keeps the team moving, and helps translate a shared vision into real progress.' },
          ].map((founder, index) => (
            <li className="founder-contribution" key={founder.name}>
             <StoryReveal className="founder-contribution__copy">
              <p className="founder-route-eyebrow">0{index+1} / {founder.discipline}</p>
              <h3><FounderHandwriting kind={index===0?'technology':index===1?'creative':'operations'} /></h3>
              <p className="founder-contribution__body">{founder.copy}</p>
              <p className="founder-contribution__name">{founder.name}<span>{founder.role}</span></p>
             </StoryReveal>
             <span className="founder-route-point" data-story-node="" aria-hidden="true" />
             <div className="founder-contribution__visual" aria-hidden="true"><span className="founder-contribution__monogram">{founder.code}</span><span className="founder-contribution__orbit" /></div>
            </li>
          ))}
        </ol>

        <div className="founder-route-closing">
         <StoryReveal className="founder-route-resolution">
          <p><FounderHandwriting kind="closing" /></p>
         </StoryReveal>
         <span className="founder-route-point founder-route-point--end" data-story-node="" aria-hidden="true" />
         <StoryReveal className="founder-route-final">
          <p>Three perspectives, working as one.<br />That’s the story we’re still writing.</p>
         </StoryReveal>
        </div>
       </div>
      </FounderPath>
    </FounderJourney>
    <StoryExpertise />
    <div className="story-faq-shell"><StoryFaq /></div>
    </div>
    </>
  )
}
