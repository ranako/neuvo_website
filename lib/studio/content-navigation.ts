export type ContentField={id:string;kind:'text'|'asset'|'link';value:string;original:string;source:string;route:string;label?:string;sectionLabel?:string;sectionOrder?:number}
export function sourceSection(source:string){
 if(source.includes('StoryLineup'))return 'Our lineup'
 if(source.includes('app/our-story/page'))return 'How the studio began'
 if(source.includes('ExpertiseIllustration'))return 'What we bring'
 if(source.includes('Brush lettering'))return 'Handwritten headings'
 const groups:[RegExp,string][]=[[/Footer/,'Footer'],[/FloatingNav|HeaderContact/,'Navigation'],[/LoadingScreen/,'Loading intro'],[/Cursor/,'Pointer interactions'],[/Hero|Intro/,'Introduction'],[/Showreel/,'Showreel'],[/Founder/,'Founders'],[/StoryExpertise/,'What we bring'],[/ClientReviews|Review|Testimonials/,'Testimonials'],[/Faq|FAQ/,'Questions & answers'],[/System|Capabilities/,'Services'],[/Works|WorkGallery|ProjectCard/,'Selected work'],[/Message|ContactForm/,'Contact form'],[/Schedule/,'Book a call'],[/Social/,'Social links'],[/Process/,'Process']]
 return groups.find(([pattern])=>pattern.test(source))?.[1]||'Page content'
}
export function fieldSection(field:ContentField){return field.sectionLabel||sourceSection(field.source)}
export function fieldLabel(field:ContentField){
 if(field.label)return field.label
 if(field.source.includes('Brush lettering')){const name=field.source.split('/').pop()?.trim()||'';return ({origin:'Opening heading',technology:'Technology heading',creative:'Creative direction heading',operations:'Operations heading',closing:'Closing heading'} as Record<string,string>)[name]||'Handwritten heading'}
 if(field.kind==='text')return field.original.trim()||'Text'
 const name=field.original.split(/[?#]/)[0].split('/').pop()||''
 if(field.kind==='link')return /mailto:/.test(field.original)?'Email link':/tel:/.test(field.original)?'Phone link':'Link destination'
 if(/logo|wordmark/i.test(name))return 'Brand logo'
 if(/poster|thumbnail/i.test(name))return 'Video cover'
 if(/\.(mp4|webm)$/i.test(name))return /showreel/i.test(name)?'Showreel video':'Video'
 return name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').replace(/^./,s=>s.toUpperCase())||'Image or media'
}
export function pageLabel(route:string){
 const known:Record<string,string>={'/':'Home','/our-story':'Our Story','/why-us':'Why Us','/work':'Work','/contact':'Contact','/pricing':'Pricing','/terms':'Terms & Conditions','/privacy':'Privacy Policy'}
 if(known[route])return known[route]
 const name=(route.split('/').pop()||'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).replace('Ui Ux','UI/UX')
 return route.startsWith('/work/category/')?name+' collection':name
}
export function pageFamily(route:string){return route.startsWith('/services/')?'Programmes':route.startsWith('/work/category/')?'Project collections':route.startsWith('/work/')?'Projects':'Main pages'}
