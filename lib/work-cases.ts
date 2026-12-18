import { PROJECTS } from './works'
export type WorkCase = { slug:string; title:string; description:string; image:string; frames:string[]; galleryVideos?:string[]; services:string[] }
const names = ['Move On','MedonTime','Paytm','Vapor & Verse','Encurn Studio','Beanstalk','Tarang','RNKD']
export const WORK_CASES:WorkCase[] = names.map((title,index)=>({
 slug:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'), title,
 description:index===1 ? 'MedonTime rethinks how people experience healthcare through a more connected digital platform. Appointments, medical information and essential services come together through clear hierarchy, thoughtful interfaces and purposeful interaction.' : `${title} is a focused brand and web experience crafted by Neuvo Haus, from the first concept through to a polished, production-ready launch.`,
 image:`/images/work-import/p-${index+1}.jpg`,
 frames:index===1 ? Array.from({length:5},(_,i)=>`/images/work-import/f-${i+1}.jpg`) : Array.from({length:5},()=>`/images/work-import/p-${index+1}.jpg`),
 services:['Concept','Web Design','Web Development','3D Design','WebGL','Animation'],
}))
export function findWorkCase(slug:string):WorkCase|undefined {
 const imported=WORK_CASES.find(project=>project.slug===slug)
 if(imported)return imported
 const legacy=PROJECTS.find(project=>project.slug===slug)
 return legacy ? {slug:legacy.slug,title:legacy.title,description:legacy.subtitle,image:legacy.image,frames:PROJECTS.map(project=>project.image),services:['Visual identity','Art direction','Typography']} : undefined
}

export const HOME_WORK_CASES=['move-on','medontime','beanstalk','vapor-verse','rnkd'].map(slug=>WORK_CASES.find(project=>project.slug===slug)!)
