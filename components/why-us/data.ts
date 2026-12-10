const a = (name: string) => `/why-us/assets/${name}`

export const services = [
  {
    number: "01",
    title: "Discovery & Strategy",
    first:
      "Before the journey begins, the gods align on destiny. This is our first meeting, where we listen to your ambitions, your fears, what you want to build. Without this moment, there is no voyage.",
    second:
      "The fleet sets sail. We dive deep into your world — research, references, market, competition. We leave the harbour to understand where you belong in the world.",
  },
  {
    number: "02",
    title: "Concept & Creation",
    first:
      "The forge is lit. Ideas turn into direction as we sketch, test and refine — naming, identity, interface — until every piece feels like it was always meant to exist.",
    second:
      "We shape a visual language that is bold where it should be and quiet where it must be, then pressure-test it against your story and your audience.",
  },
  {
    number: "03",
    title: "Presentation & Delivery",
    first:
      "The ship reaches the shore. We present the work with clarity, walk you through every decision, and refine it together until it is exactly right.",
    second:
      "From final design to a fast, polished build, we hand over files, systems and guidelines that your team can launch and grow with confidence.",
  },
  {
    number: "04",
    title: "Privacy & Security",
    first:
      "The vault stays sealed. Your ideas, files and unreleased work are handled under strict access, from the first call to the final handover.",
    second:
      "NDAs on request, private review links and careful file hygiene mean nothing leaves the room until you decide it should. No leaks, by design.",
  },
]

export const capabilities = [
  { title: "Start to Finish", image: a("cap-start.webp") },
  { title: "Speed", image: a("cap-speed.webp") },
  { title: "Experienced Pros", image: a("cap-pros.webp") },
  { title: "Top Quality", image: a("cap-quality.webp") },
  { title: "Scale", image: a("cap-scale.webp") },
]

export const works = [
  { title: "Dusk", image: a("work-dusk.webp") },
  { title: "Hood", image: a("work-hood.webp") },
  { title: "Search like never before", image: a("work-search.webp") },
  { title: "Enter the Void", image: a("work-void.webp") },
  { title: "On Da Track", image: a("work-track.webp") },
]

// TODO: replace the 2nd and 3rd entries with real client reviews + portraits.
export const reviews = [
  {
    quote:
      "The Neuvo team is highly creative, responsive and collaborative. Over the years they have become an extension of our Product Design and Research team. Thank you for consistently delivering high quality Design under tight deadlines.",
    name: "Malini Leveque",
    role: "Vice President, Product Design and Research at Citrix",
    image: a("review-1.webp"),
  },
  {
    quote:
      "Placeholder review — swap in a real client quote here. Short, specific and honest reads best: what problem you had, and what changed after working with Neuvo.",
    name: "Client Name",
    role: "Role, Company",
    image: "",
  },
  {
    quote:
      "Placeholder review — a second real quote goes here. The slider, dots and arrows already handle any number of reviews.",
    name: "Client Name",
    role: "Role, Company",
    image: "",
  },
]

export const faqs = [
  {
    q: "What problem does Neuvo solves",
    a: "Most brands don’t have a creativity problem—they have a clarity problem. We transform ideas into meaningful visual experiences that make brands easier to understand, remember, and connect with. From branding and UI/UX to digital experiences and content, we make creativity work with purpose.",
  },
  {
    q: "Why should I choose Neuvo over a traditional agency?",
    a: "You work directly with the people designing and building your project—no layers, no hand-offs, no diluted ideas. That means faster decisions, clearer communication and craft that stays consistent from first sketch to launch.",
  },
  {
    q: "How does Neuvo approach a new project ?",
    a: "We start by listening: your goals, audience and constraints. Then we move through discovery, concept, design and delivery in short, visible steps, so you always know where the work stands and can shape it along the way.",
  },
  {
    q: "What makes Neuvo’s work different ?",
    a: "Strategy and design are never separate here. Every layout, motion and line of copy is tied to a reason, which is why our work feels distinctive and still performs—clear, fast and memorable.",
  },
  {
    q: "Why Neuvo ?",
    a: "Because we care about the details people feel but rarely notice. Thoughtful design, privacy-minded workflows and a team that treats your project like its own.",
  },
]

export const brandLogo = "/images/hero/neuvo-logo.svg"
export const discoveryArt = a("discovery.webp")
export const keyArt = a("ctrl-key.png")
