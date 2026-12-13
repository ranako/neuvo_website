
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { FOOTER_EMAIL } from '@/lib/footer'
import { StoryReveal } from './StoryReveal'

// First answer follows Figma; the remaining answers are editorial draft copy.
const questions = [
  { question: 'What problem does Neuvo solve?', answer: 'Most brands don’t have a creativity problem. They have a clarity problem. We transform ideas into meaningful visual experiences that make brands easier to understand, remember, and connect with. From branding and UI/UX to digital experiences and content, we make creativity work with purpose.' },
  { question: 'Why choose Neuvo over a traditional agency?', answer: 'Our creative, technical, and operational perspectives work together. You work with a small team that connects the thinking behind your brand with the details of how it looks and works.' },
  { question: 'How does Neuvo approach a new project?', answer: 'We begin with a conversation about your business, audience, and goals. From there, we define the direction and scope, explore ideas together, and refine the work through feedback before delivery.' },
  { question: 'What makes Neuvo’s work different?', answer: 'We consider strategy, design, and technology together. Every visual and functional decision should support what your brand needs to communicate, so the final experience feels connected.' },
  { question: 'Why Neuvo?', answer: 'If you want a team that cares about both the idea and its execution, we’d like to talk. We bring creative direction, technology, and operations together to build work with a clear purpose.' },
]

export function StoryFaq() {
  return (
    <section className="story-faq font-grotesk" aria-labelledby="story-faq-title">
      <div className="story-faq-inner">
       <div className="story-faq-questions">
        <StoryReveal className="story-faq-heading">
          <p className="story-kicker"><SiteText id="86ec578ed54f" value={"03 / A little more clarity"} source="components/story/StoryFaq.tsx"/></p>
          <h2 id="story-faq-title"><SiteText id="2fb2bb855fc0" value={"Before"} source="components/story/StoryFaq.tsx"/><br /><SiteText id="9e1543d0753e" value={"we begin."} source="components/story/StoryFaq.tsx"/></h2>
          <p className="story-faq-intro"><SiteText id="ca4578b5cf6a" value={"A few things worth knowing about the way we think and work."} source="components/story/StoryFaq.tsx"/></p>
        </StoryReveal>
        <div className="story-faq-list">
          {questions.map((item, index) => (
            <details key={item.question} open={index === 0} name="story-faq">
              <summary><span className="story-faq-number"><SiteText id="379ca2be60bb" value={"0"} source="components/story/StoryFaq.tsx"/>{index+1}</span><span><SiteText id="992ce6e2a92a" value={item.question} source="components/story/StoryFaq.tsx"/></span><span className="story-faq-plus" aria-hidden="true" /></summary>
              <div className="story-faq-answer"><p><SiteText id="e38a65e7b4e6" value={item.answer} source="components/story/StoryFaq.tsx"/></p></div>
            </details>
          ))}
        </div>
       </div>
        <div className="story-faq-contact"><div><span className="story-kicker"><SiteText id="198756d8c792" value={"Your next chapter"} source="components/story/StoryFaq.tsx"/></span><p><SiteText id="2e9534115f3c" value={"Have something"} source="components/story/StoryFaq.tsx"/><br /><SiteText id="bb7c81182211" value={"on your mind?"} source="components/story/StoryFaq.tsx"/></p></div><SiteElement component={"a"} cmsId="25289e453720" cmsSource="components/story/StoryFaq.tsx" href={`mailto:${FOOTER_EMAIL}`}><SiteText id="11186edea710" value={"Let’s talk "} source="components/story/StoryFaq.tsx"/><span aria-hidden="true"><SiteText id="0aad51627b2e" value={"↗"} source="components/story/StoryFaq.tsx"/></span></SiteElement></div>
      </div>
    </section>
  )
}
