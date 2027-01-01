import { contentKey, type StudioDocument } from './schema'
import { collectionDefaults, importAdobePortfolio, projectWithCaseStudy, type Collections, type CollectionKey, type Member } from './collections'
import { lockedMemberId, lockedMemberPortrait } from './locked-member-portrait'

// Page-editor keys include a hash of the original value, even after defaults change.
const legacyTeam:Record<string,{photoId:string;image?:string}>={
 'founder-niloy':{photoId:'959e52b73360:Niloy Das:src'},
 'founder-kenil':{photoId:'959e52b73360:Kenil Patel:src'},
 f7b304:{photoId:'f7b304photo:src',image:'/images/story/team-vraj-placeholder.svg'},
 f7b305:{photoId:'f7b305photo:src',image:'/images/story/team-paras-placeholder.svg'},
}

const previousLineup: Record<string, { names: string[]; roles: string[]; bio?: string }> = {
 'founder-niloy': { names: [], roles: ['Creative direction'] },
 'founder-kenil': { names: ['Kenil'], roles: ['Operations', 'CTO'] },
 [lockedMemberId]: {
  names: ['Shivam', 'Rana Suyamraj'], roles: ['Studio team'],
  bio: 'Suyam is part of the team bringing Neuvo Haus to life, where creative ideas and digital experiences come together.',
 },
 f7b304: { names: [], roles: ['Technology', 'Founding team · Technology'] },
 f7b305: {
  names: ['Paras Gujariya'], roles: ['Creative', 'Founding team · Creative'],
  bio: 'Paras brings a creative perspective to the studio, helping ideas take shape through visual exploration and design.',
 },
}

function refreshLineupIdentity(member: Member, current: Member): Member {
 const previous = previousLineup[member.id]
 if (!previous) return member
 return {
  ...member,
  name: previous.names.includes(member.name) ? current.name : member.name,
  role: previous.roles.includes(member.role) ? current.role : member.role,
  bio: member.bio === previous.bio ? current.bio : member.bio,
 }
}

export function editableMembers(document:StudioDocument):Collections['members'] {
 const saved=document.collections?.members
 return (saved??collectionDefaults.members).map(member=>{
  const {id}=member
  const legacy=legacyTeam[id]
  const defaults=collectionDefaults.members.find(row=>row.id===id)??member
  const current=defaults.image
  const updated=refreshLineupIdentity(member, defaults)
  // Apply the lock to draft previews as well as documents loaded from the server.
  if(id===lockedMemberId)return {...updated,image:lockedMemberPortrait,archived:false}
  // Keep custom uploads and deliberate removals for the other members.
  const original=legacy?.image??current
  if(saved&&(!legacy||member.image!==original))return updated
  const override=document.assets[contentKey(id+'photo:src',current)]??
   (legacy?document.assets[contentKey(legacy.photoId,original)]:undefined)
  const image=override===original?current:(override??current)
  if(saved)return {...updated,image}
  const previous=previousLineup[id]
  const text=(key: string, value: string, prior: string[] = []) =>
   [value,...prior].map(base=>document.text[contentKey(id+key,base)]?.value).find(value=>value!==undefined)
  return refreshLineupIdentity({
   ...updated,image,
   name:text('name',member.name,previous?.names)??member.name,
   role:text('role',member.role,previous?.roles)??member.role,
  }, defaults)
 })
}

/** Carry supported page-editor overrides into the collection when it is first edited. */
export function editableCollection(document: StudioDocument, key: CollectionKey): Collections[CollectionKey][number][] {
 if(key==='members')return editableMembers(document)
 if(key==='projects'&&document.collections?.projects)return document.collections.projects.map(projectWithCaseStudy)
 const saved=document.collections?.[key]
 if(saved)return saved
 const text=(id:string,value:string)=>document.text[contentKey(id,value)]?.value??value
 const asset=(id:string,value:string)=>document.assets[contentKey(id+':src',value)]??value
 switch(key){
  case 'faqs':return collectionDefaults.faqs.map(f=>{
   const [question,answer]=f.pages[0].startsWith('/services/')?['c9bb4037f142','90515e0c39ab']:f.pages[0]==='/our-story'?['992ce6e2a92a','e38a65e7b4e6']:f.pages[0]==='/why-us'?['a8eb9327faeb','4c305c90aa18']:['241e3968fef3','34f673d88ab2']
   return {...f,question:text(question,f.question),answer:text(answer,f.answer)}
  })
  case 'testimonials':return collectionDefaults.testimonials.map(t=>t.pages.includes('/why-us')?{
   ...t,name:text('4ac401a27c57',t.name),role:text('a00c9b7b76e7',t.role),quote:text('005717499f4c',t.quote),image:asset('7bece22c12cf:'+t.id.replace('why-review-',''),t.image),
  }:t)
  case 'projects':return importAdobePortfolio(collectionDefaults.projects).map(p=>({
   ...p,title:text('c2d96aa321c4',p.title),description:text('01345bc68514',p.description),
   frames:p.frames.map((frame,i)=>asset('0229e7c57cf2:'+p.slug+'-'+i,frame)),
  }))
 }
}
