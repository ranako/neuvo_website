import { PROJECTS } from './works'
import type { ProjectLinks } from './studio/external-links'
export type WorkCase = {
 slug:string; title:string; description:string; image:string; coverVideo?:string; coverVideoFirstInGallery?:boolean; frames:string[]; galleryVideos?:string[]; services:string[]
 challenge?:string; approach?:string; outcome?:string
 externalLinks?: ProjectLinks
 heroMedia?: { kind: 'image' | 'video'; src: string; fit?: 'cover' | 'contain' }
}
const names = ['Move On','MedonTime','Paytm','Vapor & Verse','Encurn Studio','Beanstalk','Tarang','RNKD']
const portfolio = {
 beanstalk: {
  title:'Beanstalk', description:'Beanstalk is a brand identity project focused on building a distinctive and memorable visual presence through thoughtful design, cohesive branding, and a clear brand language.',
  services:['Brand Strategy','Brand Identity','Logo Design','Visual System','Typography','Art Direction'], count:8,
 },
 kataan: {
  title:'Kataan', description:'Kataan is a brand identity project focused on creating a distinctive visual language that reflects its character, builds recognition, and establishes a consistent brand presence.',
  services:['Brand Identity','Logo Design','Visual System','Typography','Packaging Design','Art Direction'], count:13, omitted:9,
 },
 rnkd: {
  title:'RNKD', description:"RNKD is a branding project focused on creating a bold and distinctive identity that communicates the brand's character through a cohesive visual language and thoughtful design.",
  services:['Brand Identity','Logo Design','Visual System','Typography','Art Direction'], count:9,
 },
 tarang: {
  title:'Tarang', description:'Tarang is a conceptual fintech brand designed to simplify digital payments through a seamless, accessible, and trustworthy UPI experience. Its identity combines modern visuals with a clear and approachable design language.',
  services:['Brand Strategy','Brand Identity','Logo Design','Visual System','UI/UX Design','App Interface Design','Art Direction'], count:17,
 },
 'vapor-verse': {
  title:'Vapor & Verse', description:"Vapor & Verse is a logo design project exploring a distinctive visual identity that captures the brand's personality through thoughtful typography, creative expression, and a memorable mark.",
  services:['Logo Design','Visual Identity','Typography','Brand Mark Development','Art Direction'], count:8, omitted:3,
 },
} satisfies Record<string,{title:string; description:string; services:string[]; count:number; omitted?:number}>

export const portfolioCases:Record<string,WorkCase> = Object.fromEntries(Object.entries(portfolio).map(([slug,details])=>{
 const {title,description,services,count}=details
 const directory=`/images/work-portfolio/${slug}`
 const image=`${directory}/cover.webp`
 const omitted='omitted' in details ? details.omitted : undefined
 const artwork=Array.from({length:count},(_,i)=>i+1).filter(number=>number!==omitted)
 return [slug,{slug,title,description,services,image,frames:[image,...artwork.map(number=>`${directory}/${number}.webp`)]}]
}))

export const legacyWorkCases:WorkCase[] = names.map((title,index)=>({
 slug:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'), title,
 description:index===1 ? 'MedonTime rethinks how people experience healthcare through a more connected digital platform. Appointments, medical information and essential services come together through clear hierarchy, thoughtful interfaces and purposeful interaction.' : `${title} is a focused brand and web experience crafted by Neuvo Haus, from the first concept through to a polished, production-ready launch.`,
 image:`/images/work-import/p-${index+1}.jpg`,
 frames:index===1 ? Array.from({length:5},(_,i)=>`/images/work-import/f-${i+1}.jpg`) : Array.from({length:5},()=>`/images/work-import/p-${index+1}.jpg`),
 services:['Concept','Web Design','Web Development','3D Design','WebGL','Animation'],
 ...(index===1?{
  challenge:'Make appointments, medical information, and everyday healthcare services easier to find in one place.',
  approach:'Use a clear visual hierarchy to guide people to the next step. An hourglass mark connects the ideas of care and time, and carries through to the app icon and opening screen.',
  outcome:'The project gallery shows how the identity works across the app icon, mobile launch screen, and brand imagery.',
 }:{}),
}))
export const WORK_CASES:WorkCase[] = [...legacyWorkCases.map(project=>portfolioCases[project.slug]??project),portfolioCases.kataan]
export function findWorkCase(slug:string):WorkCase|undefined {
 const imported=WORK_CASES.find(project=>project.slug===slug)
 if(imported)return imported
 const legacy=PROJECTS.find(project=>project.slug===slug)
 return legacy ? {slug:legacy.slug,title:legacy.title,description:legacy.subtitle,image:legacy.image,frames:PROJECTS.map(project=>project.image),services:['Visual identity','Art direction','Typography']} : undefined
}

export const HOME_WORK_CASES=['move-on','medontime','beanstalk','vapor-verse','rnkd'].map(slug=>WORK_CASES.find(project=>project.slug===slug)!)
