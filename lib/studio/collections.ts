import { WORK_CASES, HOME_WORK_CASES, findWorkCase, legacyWorkCases, portfolioCases, type WorkCase } from '../work-cases'
import { PROJECTS } from '../works'
import { WORK_PROGRAMMES } from '../work-programmes'
import { REVIEWS } from '../reviews'
import { faqs, reviews } from '../../components/why-us/data'
import { storyQuestions, contactQuestions, whyQuestions } from './faq-defaults'

type Entry = { id: string; archived: boolean }
export type Member = Entry & { name: string; role: string; image: string; bio: string; link: string }
export type Testimonial = Entry & { name: string; role: string; company: string; quote: string; image: string; pages: string[] }
export type FaqEntry = Entry & { question: string; answer: string; pages: string[] }
export type ProjectEntry = Entry & WorkCase & { categories: string[]; featured: boolean; selectedForWork?: boolean; galleryVideos?: string[] }
export type Collections = { members: Member[]; testimonials: Testimonial[]; faqs: FaqEntry[]; projects: ProjectEntry[] }
export type CollectionKey = keyof Collections
export const categoryIds: string[] = WORK_PROGRAMMES.map(category => category.id)
export const faqPages = ['/our-story', '/why-us', '/contact']
export const reviewPages = ['/', '/why-us']
const entry = (id: string) => ({ id, archived: false })

export const collectionDefaults: Collections = {
 members: [
  { ...entry('f7b304'), name:'Vraj Shah', role:'Founding team · Technology', image:'/images/story/team-vraj-placeholder.svg', bio:'', link:'' },
  { ...entry('f7b305'), name:'Paras Gujariya', role:'Founding team · Creative', image:'/images/story/team-paras-placeholder.svg', bio:'', link:'' },
 ],
 projects: [...WORK_CASES, ...PROJECTS.filter(p => !WORK_CASES.some(w => w.slug === p.slug)).map(p => findWorkCase(p.slug)!)].map(project => ({
  ...entry(project.slug), ...project, featured:HOME_WORK_CASES.some(p=>p.slug===project.slug),
  ...(project.slug==='kataan'?{selectedForWork:true}:{}),
  categories:WORK_PROGRAMMES.filter(c => (c.projects as readonly string[]).includes(project.slug)).map(c => c.id),
 })),
 faqs: [
  ...storyQuestions.map((q,i)=>({...entry('story-'+i),...q,pages:['/our-story']})),
  ...faqs.map((q,i)=>({...entry('why-'+i),question:whyQuestions[i],answer:q.a,pages:['/why-us']})),
  ...faqs.map((q,i)=>({...entry('contact-'+i),question:contactQuestions[i],answer:q.a.replace(/[\u2014\u2013]/g, ', '),pages:['/contact']})),
 ],
 testimonials: [
  ...REVIEWS.filter(r=>r.approved).map(r=>({...entry(r.id),name:r.name,role:r.designation,company:r.company,quote:r.quote,image:r.image||'',pages:['/']})),
  ...reviews.map((r,i)=>({...entry('why-review-'+i),name:r.name,role:r.role,company:'',quote:r.quote,image:r.image||'',pages:['/why-us']})),
 ],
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

export function projectLists(collections?: Partial<Collections>) {
 const projects = (collections?.projects ?? collectionDefaults.projects).filter(p=>!p.archived && p.slug && p.title && p.image).map(p=>p.frames.length || p.galleryVideos?.length ? p : {...p,frames:[p.image]})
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
 if(result.members?.some(m=>!required(m.name,160)||!string(m.role,160)||!string(m.bio)||!string(m.image,2048)||(m.image&&!isCollectionMedia(m.image))||!string(m.link,2048)||(m.link&&!/^https?:\/\/[^\s]+$/i.test(m.link))))throw new Error('Check member names, photos and profile links.')
 if(result.faqs?.some(f=>!required(f.question,300)||!required(f.answer)||!list(f.pages,faqPages)))throw new Error('Each FAQ needs a question and an answer.')
 if(result.testimonials?.some(t=>!required(t.name,160)||!required(t.quote)||!string(t.role,160)||!string(t.company,160)||!string(t.image,2048)||(t.image&&!isCollectionMedia(t.image))||!list(t.pages,reviewPages)))throw new Error('Check testimonial attribution, quote and portrait.')
 if(result.projects){
  const slugs=new Set<string>()
  for(const p of result.projects){
   if(!required(p.slug,100)||!/^([a-z0-9]+-)*[a-z0-9]+$/.test(p.slug)||['category','studio-preview'].includes(p.slug)||slugs.has(p.slug)||collectionDefaults.projects.some(original=>original.slug===p.slug&&original.id!==p.id)||!required(p.title,160)||!required(p.description)||!required(p.image,2048)||!isCollectionMedia(p.image)||!Array.isArray(p.frames)||p.frames.length>40||p.frames.some(f=>!required(f,2048)||!isCollectionMedia(f))||!Array.isArray(p.services)||p.services.length>30||p.services.some(s=>!required(s,160))||!list(p.categories,categoryIds)||typeof p.featured!=='boolean'||(p.selectedForWork!==undefined&&typeof p.selectedForWork!=='boolean')||(p.galleryVideos!==undefined&&(!Array.isArray(p.galleryVideos)||p.galleryVideos.length>40||p.galleryVideos.some(v=>!required(v,2048)||!isCollectionMedia(v)))))throw new Error('Projects need a unique URL slug, title, description and cover.')
   slugs.add(p.slug)
  }
 }
 return result
}
