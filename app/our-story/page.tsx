import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'

import { SiteText } from '@/components/studio/SiteContent'
import { StoryReveal } from '@/components/story/StoryReveal'
import { FounderPortraits } from '@/components/story/FounderPortraits'
import { FounderHandwriting } from '@/components/story/FounderHandwriting'
import { FounderJourney, FounderPath } from '@/components/story/FounderJourney'
import { StoryExpertise } from '@/components/story/StoryExpertise'
import { StoryTeam } from '@/components/story/StoryTeam'
import { StoryHero } from '@/components/story/StoryHero'
import { Manrope } from 'next/font/google'
import { StoryFaq } from '@/components/story/StoryFaq'
import { StoryCursor } from '@/components/story/StoryCursor'
import { StoryFooterBoundary } from '@/components/story/StoryFooterBoundary'
import './story.css'
import './story-redesign.css'
import './founder-flow.css'

const storyFont=Manrope({subsets:['latin'],weight:['400','500','600'],display:'swap',variable:'--font-story'})

export const generateMetadata=()=>knownPageMetadata('/our-story')

export default function OurStoryPage() {
  return (
    <><PageStructuredData path="/our-story" {...pageSearch['/our-story']} type="AboutPage"/>
    <>
    <StoryCursor />
    <StoryFooterBoundary />
    <div className={`story-page ${storyFont.variable}`}>
    <StoryHero />
    <FounderJourney>
      <div className="founder-story-inner">
        <div className="founder-story-opening">
          <p className="founder-story-kicker"><SiteText id="b4d91f827ac3" value="The Neuvo Haus founders" source="app/our-story/page.tsx"/></p>
          <h2 id="story-origin-title"><SiteText id="b01366ed425e" value={"Three minds."} source="app/our-story/page.tsx"/><br /><span><SiteText id="39668838f742" value={"One direction."} source="app/our-story/page.tsx"/></span></h2>
          <p className="founder-story-intro"><SiteText id="a847c15bde39" value="We bring creative direction, technology, and operations into the same conversation from the start. That’s how a clear idea carries through from the first sketch to launch." source="app/our-story/page.tsx"/></p>
          <ul className="founder-story-roles">
            <li><SiteText id="47a8e3d29cb1" value="Niloy Das" source="app/our-story/page.tsx"/><span><SiteText id="14c982a7de35" value="Creative direction" source="app/our-story/page.tsx"/></span></li>
            <li><SiteText id="a67bd35e90c4" value="Rajesh Sah" source="app/our-story/page.tsx"/><span><SiteText id="dff65b20a3c9" value="Technology" source="app/our-story/page.tsx"/></span></li>
            <li><SiteText id="f0c58a29e17b" value="Kenil Patel" source="app/our-story/page.tsx"/><span><SiteText id="be0938a2c745" value="Operations" source="app/our-story/page.tsx"/></span></li>
          </ul>
        </div>

        <div className="founder-portrait-chapter"><StoryReveal><FounderPortraits /></StoryReveal></div>
      </div>

      <FounderPath>
       <div className="founder-route-inner">
        <div className="founder-origin-intro">
          <StoryReveal className="founder-origin-title">
            <p className="founder-route-eyebrow"><SiteText id="efa5caf53bc7" value={"A shared starting point"} source="app/our-story/page.tsx"/></p>
            <h3><FounderHandwriting kind="origin" /></h3>
          </StoryReveal>
          <span className="founder-route-point" data-story-node="" aria-hidden="true" />
          <StoryReveal className="founder-origin-copy">
           <p><SiteText id="9e478394dec8" value={"Our early work lived in logos, interfaces, motion, and digital experiences. Across those projects, the same question kept returning: what makes the work mean something?"} source="app/our-story/page.tsx"/></p>
           <p><SiteText id="29183e76422f" value={"For us, the answer is connection. Between what a brand stands for, how it looks, and how it works. That thinking brings our three perspectives together at Neuvo Haus."} source="app/our-story/page.tsx"/></p>
          </StoryReveal>
        </div>

        <p className="founder-route-eyebrow founder-route-bridge"><SiteText id="32f1e59fad60" value={"Different strengths. A shared standard."} source="app/our-story/page.tsx"/></p>
        <ol className="founder-contributions" aria-label="Three perspectives behind Neuvo Haus">
          {[
            { name: 'Rajesh Sah', code: 'CTO', discipline: 'Technology', role: 'Co-founder & CTO', focus: 'Making it work.', copy: 'Rajesh brings the technical perspective. He builds the systems and technology that turn creative ideas into working digital experiences and help the studio scale.' },
            { name: 'Niloy Das', code: 'CEO', discipline: 'Creative direction', role: 'Co-founder, creative lead & CEO', focus: 'Giving it direction.', copy: 'A designer at heart and a problem solver by instinct, Niloy shapes Neuvo’s creative direction. He connects the idea with its expression, from the first thought to the smallest visual detail.' },
            { name: 'Kenil Patel', code: 'COO', discipline: 'Operations', role: 'Co-founder & COO', focus: 'Moving it forward.', copy: 'Kenil brings structure to the creative process. He turns ideas into plans, keeps the team moving, and helps translate a shared vision into real progress.' },
          ].map((founder, index) => (
            <li className="founder-contribution" key={founder.name}>
             <StoryReveal className="founder-contribution__copy">
              <p className="founder-route-eyebrow"><SiteText id="d49b30dea936" value={"0"} source="app/our-story/page.tsx"/>{index+1} <SiteText id="bff42fe67935" value={" / "} source="app/our-story/page.tsx"/><SiteText id="1f97c9a7f719" value={founder.discipline} source="app/our-story/page.tsx"/></p>
              <h3><FounderHandwriting kind={index===0?'technology':index===1?'creative':'operations'} /></h3>
              <p className="founder-contribution__body"><SiteText id="180938228a7f" value={founder.copy} source="app/our-story/page.tsx"/></p>
              <p className="founder-contribution__name"><SiteText id="1ccbed2a5b5e" value={founder.name} source="app/our-story/page.tsx"/><span><SiteText id="5949d31f197b" value={founder.role} source="app/our-story/page.tsx"/></span></p>
             </StoryReveal>
             <span className="founder-route-point" data-story-node="" aria-hidden="true" />
             <div className="founder-contribution__visual" aria-hidden="true"><span className="founder-contribution__monogram"><SiteText id="84ca52b1edcc" value={founder.code} source="app/our-story/page.tsx"/></span><span className="founder-contribution__orbit" /></div>
            </li>
          ))}
        </ol>

        <div className="founder-route-closing">
         <StoryReveal className="founder-route-resolution">
          <p><FounderHandwriting kind="closing" /></p>
         </StoryReveal>
         <span className="founder-route-point founder-route-point--end" data-story-node="" aria-hidden="true" />
         <StoryReveal className="founder-route-final">
          <p><SiteText id="3482a5594e80" value={"Three perspectives, working as one."} source="app/our-story/page.tsx"/><br /><SiteText id="7c2ce794b8fd" value={"That’s the story we’re still writing."} source="app/our-story/page.tsx"/></p>
         </StoryReveal>
        </div>
       </div>
      </FounderPath>
    </FounderJourney>
    <StoryTeam />
    <StoryExpertise />
    <div className="story-faq-shell"><StoryFaq /></div>
    </div>
    </>
  </>
  )
}
