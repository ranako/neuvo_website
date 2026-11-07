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
        <StoryReveal className="story-faq-heading">
          <h2 id="story-faq-title">The questions behind the work.<br /><em>Our point of view.</em></h2>
          <p className="story-faq-intro">Good work starts with a shared understanding. Here’s how we think, collaborate, and turn a clear direction into something you can use.</p>
        </StoryReveal>
        <div className="story-faq-list">
          {questions.map((item, index) => (
            <details key={item.question} open={index === 0} name="story-faq">
              <summary><span>{item.question}</span><span className="story-faq-plus" aria-hidden="true" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
        <div className="story-faq-contact"><p>Something we haven’t covered?</p><a href={`mailto:${FOOTER_EMAIL}`}>Say Hello</a></div>
      </div>
    </section>
  )
}
