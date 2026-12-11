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
          <p className="story-kicker">03 / A little more clarity</p>
          <h2 id="story-faq-title">Before<br />we begin.</h2>
          <p className="story-faq-intro">A few things worth knowing about the way we think and work.</p>
        </StoryReveal>
        <div className="story-faq-list">
          {questions.map((item, index) => (
            <details key={item.question} open={index === 0} name="story-faq">
              <summary><span className="story-faq-number">0{index+1}</span><span>{item.question}</span><span className="story-faq-plus" aria-hidden="true" /></summary>
              <div className="story-faq-answer"><p>{item.answer}</p></div>
            </details>
          ))}
        </div>
       </div>
        <div className="story-faq-contact"><div><span className="story-kicker">Your next chapter</span><p>Have something<br />on your mind?</p></div><a href={`mailto:${FOOTER_EMAIL}`}>Let’s talk <span aria-hidden="true">↗</span></a></div>
      </div>
    </section>
  )
}
