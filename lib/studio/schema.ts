import { collectionDefaults, founderMembers, importAdobePortfolio, importPortfolio, serviceFaqPages, validateCollections, type Collections } from './collections'
import brandPalette from './brand-palette.json'
import type { StudioFont } from './fonts'
import { studioBookingKey, studioDiscordKey, studioEmailKey, studioSocials, calendarEventPath } from './site-links'
import { webLink } from './external-links'
import { FOOTER_EMAIL } from '../footer'
import { isLockedMemberPhotoField, lockedMemberId, lockedMemberPhotoError, lockedMemberPortrait } from './locked-member-portrait'
export type TextEntry = { value: string; original: string; source: string; route?: string }
export type StudioDocument = {
  collections?: Partial<Collections>
  portfolioImported?: true
  adobePortfolioImported?: true
  foundersImported?: true
  programmeFaqsImported?: true
  version: 1
  brand: { name: string; logo: string; favicon: string; colors: Record<string,string>; headingFont: string; bodyFont: string; description?:string; fonts?:StudioFont[] }
  scene: { color: string; roughness: number; metalness: number; exposure: number; scale: number; speed: number; pointer: boolean; ambient: boolean; model: string; background: string }
  text: Record<string,TextEntry>
  assets: Record<string,string>
  links: Record<string,string>
  prices?: Record<string,number>
  /** Saved plan amounts from older Studio documents. */
}
export const defaultDocument: StudioDocument = {
 version:1,
 brand:{name:'Neuvo Haus',logo:'',favicon:'',colors:{...brandPalette},headingFont:'',bodyFont:''},
 scene:{color:brandPalette['--neuvo-border'],roughness:.12,metalness:1,exposure:1.05,scale:1,speed:1,pointer:true,ambient:true,model:'',background:''},
 text:{},assets:{},links:{}
}
export const projectControlRoles = [
 ['--studio-view-project-bg','View project background',brandPalette['--studio-view-project-bg']],
 ['--studio-view-project-text','View project text',brandPalette['--studio-view-project-text']],
 ['--studio-project-back-bg','Back link background',brandPalette['--studio-project-back-bg']],
 ['--studio-project-back-text','Back link text',brandPalette['--studio-project-back-text']],
 ['--studio-next-project-bg','Next project background',brandPalette['--studio-next-project-bg']],
 ['--studio-next-project-text','Next project text',brandPalette['--studio-next-project-text']],
 ['--studio-work-button-bg','Work tabs background',brandPalette['--studio-work-button-bg']],
 ['--studio-work-button-text','Work tabs text',brandPalette['--studio-work-button-text']],
 ['--studio-work-active-bg','Active work tabs background',brandPalette['--studio-work-active-bg']],
 ['--studio-work-active-text','Active work tabs text',brandPalette['--studio-work-active-text']],
 ['--studio-category-active-bg','Active category background',brandPalette['--studio-category-active-bg']],
 ['--studio-category-active-text','Active category text',brandPalette['--studio-category-active-text']],
 ['--studio-featured-button-bg','Home project link background',brandPalette['--studio-featured-button-bg']],
 ['--studio-featured-button-text','Home project link text',brandPalette['--studio-featured-button-text']],
] as const
export const colorRoles = [
 ...projectControlRoles,
 ['--neuvo-border','Borders and dividers',brandPalette['--neuvo-border']],['--neuvo-hover','Hover surfaces',brandPalette['--neuvo-hover']],
 ['--studio-gallery-text','Works text',brandPalette['--studio-gallery-text']],['--studio-nav-text','Navigation text',brandPalette['--studio-nav-text']],['--studio-footer','Footer background',brandPalette['--studio-footer']],
 ['--neuvo-brand','Primary brand',brandPalette['--neuvo-brand']],['--neuvo-crimson','Secondary surface',brandPalette['--neuvo-crimson']],['--studio-nav-border','Navigation border',brandPalette['--studio-nav-border']],
 ['--neuvo-paper','Page background',brandPalette['--neuvo-paper']],['--neuvo-paper-raised','Raised background',brandPalette['--neuvo-paper-raised']],
 ['--neuvo-paper-muted','Muted background',brandPalette['--neuvo-paper-muted']],['--neuvo-text','Primary text',brandPalette['--neuvo-text']],
 ['--neuvo-text-muted','Secondary text',brandPalette['--neuvo-text-muted']],['--neuvo-ink','Ink',brandPalette['--neuvo-ink']],
 ['--neuvo-olive','Accent',brandPalette['--neuvo-olive']],['--neuvo-olive-ink','Deep accent',brandPalette['--neuvo-olive-ink']],
 ['--neuvo-olive-highlight','Highlighted text',brandPalette['--neuvo-olive-highlight']],['--studio-gallery','Works background',brandPalette['--studio-gallery']],
 ['--studio-nav-active','Active navigation background',brandPalette['--studio-nav-active']],['--studio-nav-active-text','Active navigation text',brandPalette['--studio-nav-active-text']],
 ['--studio-service-brand','Brand service pills',brandPalette['--studio-service-brand']],['--studio-service-product','Product service pills',brandPalette['--studio-service-product']],
 ['--studio-on-dark','Text on dark sections',brandPalette['--studio-on-dark']],['--studio-nav','Navigation background',brandPalette['--studio-nav']]
] as const
export const siteRoutes = ['/', '/our-story','/why-us','/work','/contact','/terms','/privacy',
 '/services/branding','/services/ui-ux-design','/services/web-design-development','/services/app-design-development','/services/logo-design','/services/graphic-motion-design',
 '/work/category/branding','/work/category/ui-ux-design','/work/category/web-design-development','/work/category/app-design-development','/work/category/logo-design',
 '/work/move-on','/work/medontime','/work/paytm','/work/vapor-verse','/work/encurn-studio','/work/beanstalk','/work/tarang','/work/rnkd','/work/s8ul-esports','/work/aureon-marine','/work/canadian-policy-mart']
export function contentKey(id:string,value:string){let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return `${id}:${(h>>>0).toString(36)}`}
export function safeUrl(value:string){return value==='' || /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value)}
export function validateDocument(input:unknown, options?: { enforcePortraitLock?: boolean }):StudioDocument {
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
 const links={...d.links}
 if(links[studioEmailKey]===undefined){
  const previous=[...['3fc8539de619','ab26a2124e07'].map(id=>links[contentKey(id+':href','mailto:'+FOOTER_EMAIL)]),
   ...['433bc7370036','4f5f6b8fa694','f922931878dd'].map(id=>d.text[contentKey(id,FOOTER_EMAIL)]?.value).filter(Boolean).map(value=>'mailto:'+value)]
   .find(link=>link&&/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(link))
  if(previous)links[studioEmailKey]=previous
 }
 for(const profile of studioSocials){
  if(links[profile.id]===undefined){
   const previous=profile.legacy.map(id=>links[contentKey(id+':href',profile.defaultUrl)]).find(url=>webLink(url,...profile.domains))
   if(previous)links[profile.id]=previous
  }
 }
 if(links[studioEmailKey]&&!/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/i.test(links[studioEmailKey]))throw new Error('Enter a valid public contact email.')
 if(links[studioDiscordKey]&&!webLink(links[studioDiscordKey],'discord.gg','discord.com'))throw new Error('Enter a valid Discord invite URL.')
 if(links[studioBookingKey]&&(!/^https:\/\/(?:app\.)?cal\.com\//i.test(links[studioBookingKey])||!calendarEventPath(links[studioBookingKey])))throw new Error('Enter a valid Cal.com event URL.')
 if(d.prices!==undefined&&(!d.prices||typeof d.prices!=='object'||Array.isArray(d.prices)||Object.entries(d.prices).some(([key,price])=>!/^(video|web|uiux|brand|graphic)-[0-2]$/.test(key)||!Number.isSafeInteger(price)||price<0)))throw new Error('Invalid saved plan amounts.')
 for(const font of [d.brand.headingFont,d.brand.bodyFont])if(typeof font!=='string'||!/^[\w\s,\-]*$/.test(font)||font.length>150)throw new Error('Invalid font family.')
 if(Object.keys(d.text).length>15000)throw new Error('Too many text entries.')
 for(const entry of Object.values(d.text))if(!entry||typeof entry.value!=='string'||typeof entry.original!=='string'||typeof entry.source!=='string'||entry.value.length>15000||entry.original.length>15000||entry.source.length>300)throw new Error('Invalid text entry.')
 if(JSON.stringify(d).length>4_000_000)throw new Error('The website document is too large.')
 const collections=d.collections===undefined?undefined:{...validateCollections(d.collections)}
 if(collections?.projects && d.portfolioImported!==true)collections.projects=importPortfolio(collections.projects)
 const adobePortfolioImported=d.adobePortfolioImported===true||!!collections?.projects
 if(collections?.projects && d.adobePortfolioImported!==true){
  collections.projects=importAdobePortfolio(collections.projects)
  validateCollections(collections)
 }
 if(collections?.members && d.foundersImported!==true){
  const existing=collections.members
  collections.members=[
   ...founderMembers.filter(member=>!existing.some(row=>row.id===member.id)),
   ...existing,
  ]
 }
 if(collections?.faqs && d.programmeFaqsImported!==true){
  const existing=collections.faqs
  collections.faqs=[...existing,...collectionDefaults.faqs.filter(faq=>serviceFaqPages.includes(faq.pages[0])&&!existing.some(row=>row.id===faq.id)).map(faq=>({
   ...faq,question:d.text[contentKey('c9bb4037f142',faq.question)]?.value??faq.question,answer:d.text[contentKey('90515e0c39ab',faq.answer)]?.value??faq.answer,
  }))]
 }
 // Stored drafts and release history may predate the lock. Normalize them on read,
 // but reject conflicting values in a new admin submission.
 const assets={...d.assets}
 for(const id of Object.keys(assets)){
  if(!isLockedMemberPhotoField(id))continue
  if(options?.enforcePortraitLock && assets[id]!==lockedMemberPortrait)throw new Error(lockedMemberPhotoError)
  delete assets[id]
 }
 if(collections?.members){
  const submitted=d.collections?.members?.find(member=>member.id===lockedMemberId)
  if(options?.enforcePortraitLock && (!submitted || submitted.archived || submitted.image!==lockedMemberPortrait))throw new Error(lockedMemberPhotoError)
  const protectedMember=collections.members.find(member=>member.id===lockedMemberId)
  if(!protectedMember)collections.members=[...collections.members,founderMembers.find(member=>member.id===lockedMemberId)!]
  else collections.members=collections.members.map(member=>member.id===lockedMemberId?{...member,archived:false,image:lockedMemberPortrait}:member)
 }
 return {version:1,collections,portfolioImported:true,adobePortfolioImported:adobePortfolioImported?true:undefined,foundersImported:true,programmeFaqsImported:true,brand:d.brand,scene:d.scene,text:d.text,assets,links,prices:d.prices}
}
