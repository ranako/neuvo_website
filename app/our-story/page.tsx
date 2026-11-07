import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { FOOTER_EMAIL } from '@/lib/footer'
import { StoryReveal } from '@/components/story/StoryReveal'
import { FounderPortraits } from '@/components/story/FounderPortraits'
import { StoryExpertise } from '@/components/story/StoryExpertise'
import { StoryHold } from '@/components/story/StoryHold'
import { StoryFaq } from '@/components/story/StoryFaq'
import { StoryCursor } from '@/components/story/StoryCursor'
import { StoryFooterBoundary } from '@/components/story/StoryFooterBoundary'
import './story.css'

export const metadata: Metadata = {
  title: 'Our Story',
}

export default function OurStoryPage() {
  return (
    <>
    <StoryCursor />
    <StoryFooterBoundary />
    <div className="story-hero-handoff">
    <section className="story-hero font-grotesk" aria-labelledby="story-title">
      <Image
        src="/images/story/figma/hero-source-1.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="story-hero-background"
      />
      <header className="story-hero-header">
        <Link href="/" aria-label="Neuvo home">
          <Image src="/images/story/neuvo-symbol.svg" alt="Neuvo" width={53} height={42} priority />
        </Link>
        <a className="story-hello" href={`mailto:${FOOTER_EMAIL}`}>Say Hello</a>
      </header>
      <div className="story-hero-copy">
        <p>Crafting Unique Digital Experiences</p>
        <h1 id="story-title">
          <span>Driven by <em>Passion,</em></span>
          <span>Powered by <em>Creativity</em></span>
        </h1>
      </div>
    </section>
    <div className="story-hero-travel" aria-hidden="true" />
    </div>
    <StoryHold className="story-black-hold">
    <section className="founder-story font-grotesk" aria-labelledby="story-origin-title">
      <div className="founder-story-inner">
        <StoryReveal className="founder-story-opening">
          <h2 id="story-origin-title">Three minds.<br /><span>One direction.</span></h2>
          <p className="founder-story-intro">Rana Shivam Raj, Niloy Das, and Kenil Patel.<br />The people bringing Neuvo Haus to life.</p>
        </StoryReveal>

        <StoryReveal><FounderPortraits /></StoryReveal>

        <div className="founder-story-narrative">
          <StoryReveal className="founder-story-text">
            <h3>It started with<br />a need for clarity.</h3>
            <p>Our early work lived in logos, interfaces, motion, and digital experiences. Across those projects, the same question kept returning: what makes the work mean something?</p>
            <p>For us, the answer is connection. Between what a brand stands for, how it looks, and how it works. That thinking brings our three perspectives together at Neuvo Haus.</p>
          </StoryReveal>
        </div>

        <StoryReveal className="founder-story-people">
          <p className="founder-story-people-intro">Different strengths. A shared standard.</p>
          {[
            { name: 'Rana Shivam Raj', role: 'Co-founder & CTO', focus: 'Making it work.', copy: 'Shivam brings the technical perspective. He builds the systems and technology that turn creative ideas into working digital experiences and help the studio scale.' },
            { name: 'Niloy Das', role: 'Co-founder, creative lead & CEO', focus: 'Giving it direction.', copy: 'A designer at heart and a problem solver by instinct, Niloy shapes Neuvo’s creative direction. He connects the idea with its expression, from the first thought to the smallest visual detail.' },
            { name: 'Kenil Patel', role: 'Co-founder & COO', focus: 'Moving it forward.', copy: 'Kenil brings structure to the creative process. He turns ideas into plans, keeps the team moving, and helps translate a shared vision into real progress.' },
          ].map((founder, index) => (
            <details className="founder-story-person" key={founder.name} open={index === 0}>
              <summary>
                <span className="founder-story-identity"><span className="founder-story-name">{founder.name}</span><span className="founder-story-role">{founder.role}</span></span>
                <span className="founder-story-focus">{founder.focus}</span>
                <span className="founder-story-toggle" aria-hidden="true" />
              </summary>
              <p>{founder.copy}</p>
            </details>
          ))}
        </StoryReveal>

        <StoryReveal className="founder-story-closing">
          <p>Design with intention.<br />Build with <span>each other.</span></p>
          <p>Three perspectives, working as one.<br />That’s the story we’re still writing.</p>
        </StoryReveal>
      </div>
    </section>
    </StoryHold>
    <StoryHold className="story-expertise-hold"><StoryExpertise /></StoryHold>
    <div className="story-faq-shell"><StoryFaq /></div>
    </>
  )
}
