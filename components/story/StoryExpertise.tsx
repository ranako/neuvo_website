import Image from 'next/image'
import { StoryReveal } from './StoryReveal'

const expertise = [
  { name: 'Client', asset: 'client', description: 'Your perspective is part of the process.', items: ['Discovery', 'Consultation', 'Collaboration', 'Partnership', 'Growth'] },
  { name: 'Strategy', asset: 'strategy', description: 'Find the direction before defining the details.', items: ['Brand Strategy', 'Brand Positioning', 'Creative Strategy', 'Audience & Market Research', 'Digital Strategy'] },
  { name: 'Creatives', asset: 'creatives', description: 'Give a clear idea a distinctive expression.', items: ['Brand Identity', 'Digital Experience Design', 'Art Direction', 'Branding', 'Motion graphics'] },
  { name: 'Tech', asset: 'tech', description: 'Build the experience behind the idea.', items: ['Web Development', 'Digital Product Design', 'Design Systems', 'Interactive Experiences', 'Creative Technology'] },
]

export function StoryExpertise() {
  return (
    <section className="story-expertise font-grotesk" aria-labelledby="story-expertise-title">
      <StoryExpertiseHeading />
      <div className="story-expertise-field">
        <div className="story-expertise-glow" aria-hidden="true" />
        <div className="story-expertise-grid">
          {expertise.map(card => (
            <StoryReveal key={card.asset} className={`story-expertise-card story-expertise-card-${card.asset}`}>
              {card.asset === 'creatives' && <div className="story-expertise-art"><Image src="/images/works/works-visual.png" alt="" fill sizes="(max-width: 767px) 100vw, 55vw" /></div>}
              <h3><Image src={`/images/story/figma/expertise-${card.asset}.svg`} alt="" width={35} height={27} />{card.name}</h3>
              <p className="story-expertise-description">{card.description}</p>
              <ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul>
            </StoryReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function StoryExpertiseHeading() {
  return <div className="story-expertise-introduction font-grotesk"><StoryReveal className="story-expertise-heading"><h2 id="story-expertise-title">Area where expertise<br />meets <em>Neuvo</em></h2><p>Multidisciplinary expertise across<br />strategy, creative, and technology.</p></StoryReveal></div>
}
