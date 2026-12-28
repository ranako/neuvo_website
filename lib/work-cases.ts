import { PROJECTS } from './works'
import type { ProjectLinks } from './studio/external-links'
export type WorkCase = {
 slug:string; title:string; description:string; image:string; coverVideo?:string; coverVideoFirstInGallery?:boolean; frames:string[]; galleryVideos?:string[]; services:string[]
 challenge?:string; approach?:string; outcome?:string
 portfolio?: {
  headline:string; year:number; sourceUrl:string
  notes:{text:string; after?:string}[]
  media:Record<string,{width:number;height:number;alt:string}>
  links:{label:string;url:string}[]
 }
 cardNote?:string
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

export const projectEditorialDefaults: Record<string, Pick<WorkCase, 'description' | 'approach'>> = {
 'move-on': {
  description: 'Move On is a visual identity study that pairs a triangular mark with a circular symbol on a deep violet field.',
  approach: 'The two shapes use different silhouettes to create contrast. A small four-point star gives the circle a focal point, while a consistent white treatment holds the shapes together.',
 },
 paytm: {
  description: 'This Paytm portfolio study looks at how the wordmark reads in a bold, high-contrast digital composition.',
  approach: 'The cover places the dark wordmark against saturated blue. The composition puts the emphasis on letter shape, spacing and legibility.',
 },
 'encurn-studio': {
  description: 'Encurn Studio is an identity study built around a curved white mark, a lowercase wordmark and a blue background.',
  approach: 'The rounded forms connect the symbol to the lettering. A stacked wordmark helps the studio name read clearly alongside the mark in a compact arrangement.',
 },
 meridian: {
  description: 'Meridian Foundry is a visual identity and typography study that sets a small pixel-like mark against luminous red forms.',
  approach: 'The cover contrasts a compact white symbol with rounded shapes. The dark background and glowing edges bring depth without taking attention away from the mark.',
 },
 'olan-25': {
  description: 'Olan/25 is a visual study of rounded forms, saturated red and deep black, with light used to suggest depth.',
  approach: 'The composition crops the forms close to their edges. A narrow rim of light carries the eye through the image and leaves the darker areas open.',
 },
 'olan-25-editorial': {
  description: 'The Olan/25 editorial study explores monochrome art direction through an angled photograph of stacked cards.',
  approach: 'Overlapping cards and a diagonal crop create a repeated rhythm. A bright highlight draws attention to the foremost card while the layers recede into shadow.',
 },
 'olan-25-motion': {
  description: 'The Olan/25 motion study explores a cinematic composition, with a hand reaching toward a red card lit against a dark background.',
  approach: 'The piece uses directional light and an upward gesture to suggest movement within a still frame. The illuminated card gives the composition a clear focal point.',
 },
 'olan-25-print': {
  description: 'The Olan/25 print study explores how red geometric artwork reads across a stack of offset cards.',
  approach: 'Repeating the card at an offset makes its edges part of the composition. The dark surroundings give the printed shapes room to stand out.',
 },
}

export const WORK_CASES:WorkCase[] = [...legacyWorkCases.map(project=>portfolioCases[project.slug]??project),portfolioCases.kataan]
export function findWorkCase(slug:string):WorkCase|undefined {
 const imported=WORK_CASES.find(project=>project.slug===slug)
 if(imported)return imported
 const legacy=PROJECTS.find(project=>project.slug===slug)
 return legacy ? {slug:legacy.slug,title:legacy.title,description:legacy.subtitle,image:legacy.image,frames:PROJECTS.map(project=>project.image),services:['Visual identity','Art direction','Typography']} : undefined
}

export const HOME_WORK_CASES=['move-on','medontime','beanstalk','vapor-verse','rnkd'].map(slug=>WORK_CASES.find(project=>project.slug===slug)!)
