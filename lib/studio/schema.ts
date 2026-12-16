import type { StudioFont } from './fonts'
export type TextEntry = { value: string; original: string; source: string; route?: string }
export type StudioDocument = {
  version: 1
  brand: { name: string; logo: string; favicon: string; colors: Record<string,string>; headingFont: string; bodyFont: string; description?:string; fonts?:StudioFont[] }
  scene: { color: string; roughness: number; metalness: number; exposure: number; scale: number; speed: number; pointer: boolean; ambient: boolean; model: string; background: string }
  text: Record<string,TextEntry>
  assets: Record<string,string>
  links: Record<string,string>
}
export const defaultDocument: StudioDocument = {
 version:1,
 brand:{name:'Neuvo Haus',logo:'',favicon:'',colors:{},headingFont:'',bodyFont:''},
 scene:{color:'#f2d5aa',roughness:.12,metalness:1,exposure:1.05,scale:1,speed:1,pointer:true,ambient:true,model:'',background:''},
 text:{},assets:{},links:{}
}
export const colorRoles = [
 ['--neuvo-paper','Page background','#dbd6cd'],['--neuvo-paper-raised','Raised background','#e5e1d9'],
 ['--neuvo-paper-muted','Muted background','#cfc9bd'],['--neuvo-text','Primary text','#192019'],
 ['--neuvo-text-muted','Secondary text','#50584a'],['--neuvo-ink','Ink','#0c0c0c'],
 ['--neuvo-olive','Accent','#48543c'],['--neuvo-olive-ink','Deep accent','#293424'],
 ['--neuvo-olive-highlight','Highlighted text','#687650'],['--studio-gallery','Works background','#3f4d33'],
 ['--studio-nav-active','Active navigation background','#e5e1d9'],['--studio-nav-active-text','Active navigation text','#192019'],
 ['--studio-service-brand','Brand service pills','#293424'],['--studio-service-product','Product service pills','#293424'],
 ['--studio-on-dark','Text on dark sections','#f0eee5'],['--studio-nav','Navigation background','#293424']
] as const
export const siteRoutes = ['/', '/our-story','/why-us','/work','/contact','/pricing',
 '/services/branding','/services/ui-ux-design','/services/web-design-development','/services/app-design-development','/services/logo-design','/services/graphic-motion-design',
 '/work/category/branding','/work/category/ui-ux-design','/work/category/web-design-development','/work/category/app-design-development','/work/category/logo-design',
 '/work/move-on','/work/medontime','/work/paytm','/work/vapor-verse','/work/encurn-studio','/work/beanstalk','/work/tarang','/work/rnkd']
export function contentKey(id:string,value:string){let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return `${id}:${(h>>>0).toString(36)}`}
export function safeUrl(value:string){return value==='' || /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value)}
export function validateDocument(input:unknown):StudioDocument {
 const d=input as StudioDocument
 if(!d || d.version!==1 || !d.brand || !d.scene || !d.text || !d.assets || !d.links)throw new Error('Invalid website document.')
 if(typeof d.brand.name!=='string'||d.brand.name.length>120)throw new Error('Brand name is too long.')
 if(d.brand.description!==undefined&&(typeof d.brand.description!=='string'||d.brand.description.length>500))throw new Error('Keep the site description under 500 characters.')
 for(const [key,value] of Object.entries(d.brand.colors))if((!colorRoles.some(r=>r[0]===key)&&!/^--studio-paint-[a-z0-9]+$/.test(key)&&!/^--studio-project-[a-z0-9-]+$/.test(key))||!/^#[0-9a-f]{6}$/i.test(value))throw new Error('Choose a six-digit hex color.')
 if(!/^#[0-9a-f]{6}$/i.test(d.scene.color))throw new Error('Invalid model color.')
 for(const [key,min,max] of [['roughness',0,1],['metalness',0,1],['exposure',.2,3],['scale',.3,1.8],['speed',0,4]] as const)if(!Number.isFinite(d.scene[key])||d.scene[key]<min||d.scene[key]>max)throw new Error(`Invalid ${key}.`)
 if(d.brand.fonts!==undefined){
  if(!Array.isArray(d.brand.fonts)||d.brand.fonts.length>30)throw new Error('Keep up to 30 uploaded fonts in your brand.')
  const ids=new Set<string>()
  for(const font of d.brand.fonts){if(!font||typeof font.id!=='string'||!/^[a-f0-9-]{36}$/i.test(font.id)||font.url!==`/api/studio/media/${font.id}`||typeof font.name!=='string'||!font.name.trim()||font.name.length>120||typeof font.variable!=='boolean'||ids.has(font.id))throw new Error('Invalid uploaded font.');ids.add(font.id)}
 }
 if(typeof d.scene.pointer!=='boolean'||typeof d.scene.ambient!=='boolean')throw new Error('Invalid scene controls.')
 for(const value of [d.brand.logo,d.brand.favicon,d.scene.model,d.scene.background,...Object.values(d.assets),...Object.values(d.links)])if(typeof value!=='string'||value.length>2048||!safeUrl(value))throw new Error('Use a local path or a valid web, email or telephone link.')
 for(const font of [d.brand.headingFont,d.brand.bodyFont])if(typeof font!=='string'||!/^[\w\s,\-]*$/.test(font)||font.length>150)throw new Error('Invalid font family.')
 if(Object.keys(d.text).length>15000)throw new Error('Too many text entries.')
 for(const entry of Object.values(d.text))if(!entry||typeof entry.value!=='string'||typeof entry.original!=='string'||typeof entry.source!=='string'||entry.value.length>15000||entry.original.length>15000||entry.source.length>300)throw new Error('Invalid text entry.')
 if(JSON.stringify(d).length>4_000_000)throw new Error('The website document is too large.')
 return {version:1,brand:d.brand,scene:d.scene,text:d.text,assets:d.assets,links:d.links}
}
