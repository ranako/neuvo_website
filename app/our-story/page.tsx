import localFont from 'next/font/local'
import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { FounderJourney } from '@/components/story/FounderJourney'
import { StoryExpertise } from '@/components/story/StoryExpertise'
import { StoryLineup } from '@/components/story/StoryLineup'
import { StoryHero } from '@/components/story/StoryHero'
import { StoryFaq } from '@/components/story/StoryFaq'
import { StoryCursor } from '@/components/story/StoryCursor'
import './story.css'
import './story-redesign.css'
import './founder-flow.css'
import './story-lineup-edition.css'
import './story-hero.css'

const body = localFont({
  src: [
    { path: '../fonts/manrope.woff2', weight: '400' },
    { path: '../fonts/manrope.woff2', weight: '500' },
    { path: '../fonts/manrope.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-story',
})
const display = localFont({ src: '../fonts/anton.woff2', weight: '400', display: 'swap', variable: '--font-lineup' })
const serif = localFont({
  src: [
    { path: '../fonts/instrument-serif.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/instrument-serif-italic.woff2', weight: '400', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-story-serif',
})

export const generateMetadata = () => knownPageMetadata('/our-story')

export default function OurStoryPage() {
  return (
    <>
      <PageStructuredData path="/our-story" {...pageSearch['/our-story']} type="AboutPage" />
      <StoryCursor />
      <div className={`story-page ${body.variable} ${display.variable} ${serif.variable}`}>
        <StoryHero />
        <StoryLineup />
        <FounderJourney />
        <StoryExpertise />
        <div className="story-faq-shell"><StoryFaq /></div>
      </div>
    </>
  )
}
