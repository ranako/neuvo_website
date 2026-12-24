'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react'
import { HeroScene } from '@/components/hero/HeroScene'
import { SiteElement, SiteText } from '@/components/studio/SiteContent'

const source = 'components/story/StoryHero.tsx'

export function StoryHero() {
  return (
    <section id="story-intro" className="story-hero story-intro" aria-labelledby="story-title">
      <header className="story-intro__header">
        <SiteElement component={Link} cmsId="27ec1e8990c7" cmsSource={source} href="/" aria-label="Neuvo Haus home">
          <SiteElement component={Image} cmsId="75bbebfad0fe" cmsSource={source}
            src="/images/hero/neuvo-logo.svg" width={140} height={42} alt="Neuvo Haus" priority />
        </SiteElement>
      </header>

      <div className="story-intro__layout">
        <h1 id="story-title">
          <span><SiteText id="e5eee1d6adaa" value="Good ideas" source={source} /></span>{' '}
          <em><SiteText id="9f673a332fe8" value="take a team." source={source} /></em>
        </h1>

        <div className="story-intro__sculpture">
          <HeroScene modelOnly spinLabel="Click to spin" />
        </div>

        <div className="story-intro__footer">
          <p>
            <SiteText id="edb4a07bbb8a"
              value="Neuvo Haus brings strategy, design and technology into the same room, from the first conversation to the work itself."
              source={source} />
          </p>
          <nav className="story-intro__links" aria-label="Explore Our Story">
            <SiteElement component="a" cmsId="3a1cb8c59862" cmsSource={source} href="#story-team">
              <SiteText id="3db8266b4e90" value="Meet our lineup " source={source} />
              <ArrowDown size={18} aria-hidden="true" />
            </SiteElement>
            <SiteElement component={Link} cmsId="0b6e9c71df07" cmsSource={source} href="/work">
              <SiteText id="6c2aa3c6f28a" value="Explore the work " source={source} />
              <ArrowUpRight size={18} aria-hidden="true" />
            </SiteElement>
          </nav>
        </div>
      </div>
    </section>
  )
}
