import { WORK_CASES, HOME_WORK_CASES, findWorkCase, legacyWorkCases, portfolioCases, projectEditorialDefaults, type WorkCase } from '../work-cases'
import { PROJECTS } from '../works'
import { WORK_PROGRAMMES } from '../work-programmes'
import { REVIEWS } from '../reviews'
import { faqs, reviews } from '../../components/why-us/data'
import { storyQuestions, contactQuestions, whyQuestions } from './faq-defaults'
import { projectLinkFields, webLink } from './external-links'
import { matchesMemberSocial, memberProfileFields, type MemberProfiles, type MemberSocialPlatform } from './member-socials'
import { services } from '../../components/services/service-data'
import { lockedMemberId, lockedMemberPortrait } from './locked-member-portrait'
import adobePortfolio from './adobe-portfolio.json'

type Entry = { id: string; archived: boolean }
export const memberChapters = ['founders','team'] as const
export type MemberChapter = typeof memberChapters[number]
export type Member = Entry & {
 name: string; role: string; image: string; bio: string; link: string
 chapter?: MemberChapter
 socials?: {label:string;url:string}[]
 profiles?: MemberProfiles
}
export type Testimonial = Entry & { name: string; role: string; company: string; quote: string; image: string; pages: string[] }
export type FaqEntry = Entry & { question: string; answer: string; pages: string[] }
export type ProjectEntry = Entry & WorkCase & { categories: string[]; featured: boolean; selectedForWork?: boolean; galleryVideos?: string[] }
export type Collections = { members: Member[]; testimonials: Testimonial[]; faqs: FaqEntry[]; projects: ProjectEntry[] }
export type CollectionKey = keyof Collections
export const categoryIds: string[] = WORK_PROGRAMMES.map(category => category.id)
export const serviceFaqPages = Object.keys(services).map(slug=>'/services/'+slug)
export const faqPages = ['/our-story', '/why-us', '/contact', ...serviceFaqPages]
export const reviewPages = ['/', '/why-us']
const entry = (id: string) => ({ id, archived: false })

export const founderMembers:Member[] = [
 { ...entry('founder-niloy'), chapter:'founders', name:'Niloy Das', role:'CEO', image:'/images/story/figma/story-portrait-left.png', bio:'A designer at heart, Niloy shapes the studio’s creative direction and follows the idea through to the smallest visual detail.', link:'' },
 { ...entry('founder-kenil'), chapter:'founders', name:'Kenil Patel', role:'COO', image:'/images/story/figma/story-portrait-right.png', bio:'Kenil brings structure to the creative process, turning ideas into plans and keeping the team moving.', link:'' },
 { ...entry(lockedMemberId), chapter:'founders', name:'Rana Shivam Raj', role:'CTO', image:lockedMemberPortrait, bio:'Shivam is part of the team bringing Neuvo Haus to life, where creative ideas and digital experiences come together.', link:'' },
]

export const collectionDefaults: Collections = {
 members: [
  ...founderMembers,
  { ...entry('f7b304'), name:'Vraj Shah', role:'Technical Lead', image:'/images/story/team-vraj-placeholder.webp', bio:'Vraj brings a technical perspective to the studio’s work, connecting design decisions with how a digital experience will function.', link:'' },
  { ...entry('f7b305'), name:'Parth', role:'Creative Member', image:'/images/story/team-paras-placeholder.webp', bio:'Parth brings a creative perspective to the studio, helping ideas take shape through visual exploration and design.', link:'' },
 ],
 projects: [...WORK_CASES, ...PROJECTS.filter(p => !WORK_CASES.some(w => w.slug === p.slug)).map(p => findWorkCase(p.slug)!)].map(project => ({
  ...entry(project.slug), ...project, featured:HOME_WORK_CASES.some(p=>p.slug===project.slug),
  categories:WORK_PROGRAMMES.filter(c => (c.projects as readonly string[]).includes(project.slug)).map(c => c.id),
 })),
 faqs: [
  ...storyQuestions.map((q,i)=>({...entry('story-'+i),...q,pages:['/our-story']})),
  ...faqs.map((q,i)=>({...entry('why-'+i),question:whyQuestions[i],answer:q.a,pages:['/why-us']})),
  ...faqs.map((q,i)=>({...entry('contact-'+i),question:contactQuestions[i],answer:q.a.replace(/[\u2014\u2013]/g, ', '),pages:['/contact']})),
  ...Object.values(services).flatMap(service=>service.faqs.map(([question,answer],i)=>({...entry(`service-${service.slug}-${i}`),question,answer,pages:['/services/'+service.slug]}))),
 ],
 testimonials: [
  ...REVIEWS.filter(r=>r.approved).map(r=>({...entry(r.id),name:r.name,role:r.designation,company:r.company,quote:r.quote,image:r.image||'',pages:['/']})),
  ...reviews.map((r,i)=>({...entry('why-review-'+i),name:r.name,role:r.role,company:'',quote:r.quote,image:r.image||'',pages:['/why-us']})),
 ],
}

/** Supply new editorial defaults for existing projects while preserving explicit blanks and edits. */
export function projectWithCaseStudy(project: ProjectEntry): ProjectEntry {
 const original = collectionDefaults.projects.find(item=>item.id===project.id)
 if (!original) return project
 const editorial = projectEditorialDefaults[project.id]
 return {
  ...project,
  description: editorial && project.description===original.description ? editorial.description : project.description,
  challenge: project.challenge ?? original.challenge,
  approach: project.approach ?? original.approach ?? editorial?.approach,
  outcome: project.outcome ?? original.outcome,
 }
}

/** Replace imported placeholder fields while preserving Studio edits and archive state. */
export function importPortfolio(projects:ProjectEntry[]):ProjectEntry[] {
 const updated=projects.map(project=>{
  const artwork=portfolioCases[project.id]
  const legacy=legacyWorkCases.find(item=>item.slug===project.id)
  if(!artwork||!legacy)return project
  const categories=collectionDefaults.projects.find(item=>item.id===project.id)?.categories??[]
  return {
   ...project,
   description:project.description===legacy.description?artwork.description:project.description,
   image:project.image===legacy.image?artwork.image:project.image,
   frames:project.frames.every((frame,i)=>frame===legacy.frames[i])?artwork.frames:project.frames,
   services:project.services.join('\n')===legacy.services.join('\n')?artwork.services:project.services,
   categories:[...new Set([...project.categories,...categories])],
  }
 })
 if(!updated.some(project=>project.id==='kataan'||project.slug==='kataan')){
  updated.push(collectionDefaults.projects.find(project=>project.id==='kataan')!)
 }
 return updated
}

export function importAdobePortfolio(projects:ProjectEntry[]):ProjectEntry[] {
 const imports = adobePortfolio.map((project):Omit<ProjectEntry,'featured'|'archived'>=>({
  ...project,
  heroMedia:{kind:'image',src:project.heroMedia.src,fit:'contain'},
  portfolio:{...project.portfolio,media:Object.fromEntries(Object.entries(project.portfolio.media).flatMap(([src,item])=>item?[[src,item]]:[]))},
 }))
 const byId = new Map(imports.map(project=>[project.id,project]))
 const updated = projects.map(project=>{
  const imported = byId.get(project.id)
  if(!imported)return project
  byId.delete(project.id)
  const original = collectionDefaults.projects.find(item=>item.id===project.id)
  const useSourceDescription = !project.description || project.description===original?.description ||
   project.description===legacyWorkCases.find(item=>item.slug===project.id)?.description
  return {
   ...project,
   featured:project.archived?project.featured:true,
   title:project.title===original?.title ? imported.title : project.title,
   description:useSourceDescription ? imported.description : project.description,
   image:imported.image,
   heroMedia:project.heroMedia??imported.heroMedia,
   frames:imported.frames,
   cardNote:project.cardNote??imported.cardNote,
   services:!project.services.length||project.services.join('\n')===original?.services.join('\n') ? imported.services : project.services,
   categories:[...new Set([...project.categories,...imported.categories])],
   portfolio:imported.portfolio,
  }
 })
 return [...updated,...Array.from(byId.values()).filter(project=>!collectionDefaults.projects.some(item=>item.id===project.id)&&!projects.some(item=>item.slug===project.slug)).map(project=>({...project,featured:true,archived:false}))]
}

export function projectLists(collections?: Partial<Collections>) {
 const projects = (collections?.projects ?? importAdobePortfolio(collectionDefaults.projects))
  .filter(p=>!p.archived && p.slug && p.title && p.image)
  .map(projectWithCaseStudy)
  .map(p=>p.frames.length || p.galleryVideos?.length ? p : {...p,frames:[p.image]})
 const storedOrder=(collections?.projects??[]).map(p=>collectionDefaults.projects.findIndex(item=>item.id===p.id)).filter(i=>i>=0)
 const reordered=storedOrder.some((rank,i)=>i>0&&storedOrder[i-1]>rank)
 const programmes = WORK_PROGRAMMES.map(category=>({
  ...category,
  projects: reordered ? projects.filter(p=>p.categories.includes(category.id)).map(p=>p.slug) : [
   ...category.projects.filter(slug=>projects.some(p=>p.slug===slug&&p.categories.includes(category.id))),
   ...projects.filter(p=>p.categories.includes(category.id)&&!(category.projects as readonly string[]).includes(p.slug)).map(p=>p.slug),
  ],
 }))
 const home = projects.filter(p=>p.featured)
 if (!reordered) {
  const rank=(slug:string)=>{const index=HOME_WORK_CASES.findIndex(p=>p.slug===slug);return index<0?Infinity:index}
  home.sort((a,b)=>rank(a.slug)-rank(b.slug))
 }
 return { projects, programmes, home }
}

export function isCollectionMedia(value: string) {
 return /^\/(?!\/)[^\s\\]*$/.test(value)
}
export function validateCollections(input: unknown): Partial<Collections> {
 if (!input || typeof input!=='object' || Array.isArray(input)) throw new Error('Invalid collections.')
 const result=input as Partial<Collections>
 const string=(v: unknown,max=5000)=>typeof v==='string'&&v.length<=max
 const required=(v: unknown,max=5000)=>string(v,max)&&Boolean((v as string).trim())
 const list=(v: unknown,options: string[])=>Array.isArray(v)&&v.length<=options.length&&new Set(v).size===v.length&&v.every(x=>options.includes(x))
 for(const key of Object.keys(result) as CollectionKey[]){
  const rows=result[key]
  if(!Object.hasOwn(collectionDefaults,key)||!Array.isArray(rows)||rows.length>200)throw new Error('Invalid '+key+' collection.')
  const ids=new Set<string>()
  for(const row of rows){
   if(!row||!required(row.id,100)||ids.has(row.id)||typeof row.archived!=='boolean')throw new Error('Invalid collection entry.')
   ids.add(row.id)
  }
 }
 const webUrl=webLink
 if(result.members?.some(m=>!required(m.name,160)||!string(m.role,160)||!string(m.bio)||!string(m.image,2048)||(m.image&&!isCollectionMedia(m.image))||!string(m.link,2048)||(m.link&&!webUrl(m.link))))throw new Error('Check member names, photos and profile links.')
 for(const member of result.members??[]){
  if(member.chapter!==undefined&&!memberChapters.includes(member.chapter))throw new Error('Choose a chapter for each member.')
  if(member.profiles!==undefined&&(!member.profiles||typeof member.profiles!=='object'||Array.isArray(member.profiles)||Object.entries(member.profiles).some(([platform,url])=>!memberProfileFields.includes(platform as MemberSocialPlatform)||(url!==''&&!matchesMemberSocial(url,platform as MemberSocialPlatform)))))throw new Error('Use valid social profile URLs for members.')
  if(member.socials===undefined)continue
  if(!Array.isArray(member.socials)||member.socials.length>8||member.socials.some(s=>!s||!required(s.label,80)||!webUrl(s.url)))throw new Error('Each social link needs a label and a valid web address. Add up to eight per member.')
 }
 if(result.faqs?.some(f=>!required(f.question,300)||!required(f.answer)||!list(f.pages,faqPages)))throw new Error('Each FAQ needs a question and an answer.')
 if(result.testimonials?.some(t=>!required(t.name,160)||!required(t.quote)||!string(t.role,160)||!string(t.company,160)||!string(t.image,2048)||(t.image&&!isCollectionMedia(t.image))||!list(t.pages,reviewPages)))throw new Error('Check testimonial attribution, quote and portrait.')
 if(result.projects){
  const slugs=new Set<string>()
  for(const p of result.projects){
   if(p.cardNote!==undefined&&!string(p.cardNote,240))throw new Error('Keep the project card summary under 240 characters.')
   const portfolio=p.portfolio
   if(portfolio!==undefined){
    if(!portfolio||!required(portfolio.headline,300)||!Number.isInteger(portfolio.year)||portfolio.year<1900||portfolio.year>2100||!webLink(portfolio.sourceUrl,'myportfolio.com'))throw new Error('Check the source case study title, year and URL.')
    if(!Array.isArray(portfolio.notes)||portfolio.notes.length>40||portfolio.notes.some(note=>!note||!required(note.text,10000)||(note.after!==undefined&&(!required(note.after,2048)||!isCollectionMedia(note.after)))))throw new Error('Check the case study notes.')
    if(!portfolio.media||typeof portfolio.media!=='object'||Array.isArray(portfolio.media)||Object.entries(portfolio.media).length>80||Object.entries(portfolio.media).some(([src,item])=>!isCollectionMedia(src)||!item||!Number.isSafeInteger(item.width)||!Number.isSafeInteger(item.height)||item.width<1||item.height<1||item.width>20000||item.height>20000||!string(item.alt,500)))throw new Error('Check the case study image details.')
    if(!Array.isArray(portfolio.links)||portfolio.links.length>20||portfolio.links.some(link=>!link||!required(link.label,120)||!(webLink(link.url)||typeof link.url==='string'&&/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(link.url))))throw new Error('Check the case study links.')
   }
   if(p.coverVideo!==undefined&&(!required(p.coverVideo,2048)||!isCollectionMedia(p.coverVideo)||!(/^\/api\/studio\/media\/[a-f0-9-]{36}$/i.test(p.coverVideo)||/\.(mp4|webm)$/i.test(p.coverVideo))))throw new Error('Choose an MP4 or WebM for the project cover video.')
   if(p.coverVideo&&!p.image)throw new Error('Add a poster image for the project cover video.')
   if(p.coverVideoFirstInGallery!==undefined&&typeof p.coverVideoFirstInGallery!=='boolean')throw new Error('Choose whether the cover video opens the project gallery.')
   const hero=p.heroMedia
   if(hero!==undefined&&(!hero||!['image','video'].includes(hero.kind)||!required(hero.src,2048)||!isCollectionMedia(hero.src)||(hero.fit!==undefined&&!['cover','contain'].includes(hero.fit))))throw new Error('Choose a valid project page image or video.')
   if([p.challenge,p.approach,p.outcome].some(value=>value!==undefined&&!string(value,5000)))throw new Error('Keep each case study section under 5,000 characters.')
   if(p.externalLinks!==undefined&&(!p.externalLinks||typeof p.externalLinks!=='object'||Array.isArray(p.externalLinks)||Object.entries(p.externalLinks).some(([key,url])=>{
    const field=projectLinkFields.find(item=>item.key===key)
    return !field||(url!==''&&!(field.domain?webLink(url,field.domain):webLink(url)))
   })))throw new Error('Check the project’s GitHub, Behance and website URLs.')
   if(!required(p.slug,100)||!/^([a-z0-9]+-)*[a-z0-9]+$/.test(p.slug)||['category','studio-preview'].includes(p.slug)||slugs.has(p.slug)||collectionDefaults.projects.some(original=>original.slug===p.slug&&original.id!==p.id)||!required(p.title,160)||!required(p.description)||!required(p.image,2048)||!isCollectionMedia(p.image)||!Array.isArray(p.frames)||p.frames.length>40||p.frames.some(f=>!required(f,2048)||!isCollectionMedia(f))||!Array.isArray(p.services)||p.services.length>30||p.services.some(s=>!required(s,160))||!list(p.categories,categoryIds)||typeof p.featured!=='boolean'||(p.selectedForWork!==undefined&&typeof p.selectedForWork!=='boolean')||(p.galleryVideos!==undefined&&(!Array.isArray(p.galleryVideos)||p.galleryVideos.length>40||p.galleryVideos.some(v=>!required(v,2048)||!isCollectionMedia(v)))))throw new Error('Projects need a unique URL slug, title, description and cover.')
   slugs.add(p.slug)
  }
 }
 return result
}
