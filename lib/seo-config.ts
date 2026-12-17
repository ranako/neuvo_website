/** One canonical origin for metadata, structured data and discovery files. */
const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL || 'https://neuvo-website-three.vercel.app'
const parsedOrigin = new URL(configuredOrigin)
if (parsedOrigin.protocol !== 'https:' || parsedOrigin.username || parsedOrigin.password) {
  throw new Error('NEXT_PUBLIC_SITE_URL must be a public HTTPS website URL.')
}
export const siteOrigin = parsedOrigin.origin
export const absoluteUrl = (path: string) => new URL(path, `${siteOrigin}/`).href
export const studioDescription = 'An independent creative studio in India for branding, UI/UX, website and app design and development, logos, and graphic and motion design.'

export const pageSearch = {
  '/': {title:'Branding, UI/UX & Web Design Studio', description:'Neuvo Haus is an independent creative studio in India. Explore brand identity, UI/UX, web and app development, logo design, and graphic and motion design.'},
  '/our-story': {title:'Our Story & Creative Team', description:'Meet the people behind Neuvo Haus and learn how strategy, design, technology and partnership shape the independent creative studio’s work.'},
  '/why-us': {title:'Our Approach to Branding & Digital Design', description:'Discover how Neuvo Haus connects strategy, design and development, from the first conversation to delivery, with clear communication throughout.'},
  '/work': {title:'Selected Branding & Digital Design Projects', description:'Explore the Neuvo Haus portfolio: branding, UI/UX, website and app design and development, and logo design projects, organised by discipline.'},
  '/contact': {title:'Contact the Studio', description:'Talk to Neuvo Haus about branding, a website, an app or a design project. Send a message, book a conversation and find answers before getting started.'},
  '/pricing': {title:'Design & Development Pricing', description:'Explore Neuvo Haus design and development pricing by service, compare project options and contact the studio to discuss your scope and deliverables.'},
  '/services/branding': {title:'Brand Strategy & Identity Design', description:'Branding by Neuvo Haus: positioning, visual and verbal identity, logos and brand guidelines. Build a new brand or refresh an existing identity.'},
  '/services/ui-ux-design': {title:'UI/UX & Digital Product Design', description:'UI/UX design by Neuvo Haus: user research, journeys, wireframes, interface design, interactive prototypes and design systems for digital products.'},
  '/services/web-design-development': {title:'Website Design & Development', description:'Website design and development by Neuvo Haus: content structure, responsive interfaces, custom development and launch support for your digital presence.'},
  '/services/app-design-development': {title:'App Design & Development', description:'App design and development by Neuvo Haus: product planning, user journeys, interface design and development for focused mobile experiences.'},
  '/services/logo-design': {title:'Logo & Visual Identity Design', description:'Logo design by Neuvo Haus: symbols, wordmarks and logo variations, refined for legibility and delivered with practical guidance for consistent use.'},
  '/services/graphic-motion-design': {title:'Graphic & Motion Design', description:'Graphic and motion design by Neuvo Haus: visual communication, campaign graphics and moving stories that give your brand a consistent character.'},
} as const
