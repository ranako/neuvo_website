import { contentKey, type StudioDocument } from './schema'
import { collectionDefaults, type Collections, type CollectionKey } from './collections'

/** Carry supported page-editor overrides into the collection when it is first edited. */
export function editableCollection(document: StudioDocument, key: CollectionKey): Collections[CollectionKey][number][] {
 const saved=document.collections?.[key]
 if(saved)return saved
 const text=(id:string,value:string)=>document.text[contentKey(id,value)]?.value??value
 const asset=(id:string,value:string)=>document.assets[contentKey(id+':src',value)]??value
 switch(key){
  case 'members':return collectionDefaults.members.map(m=>({...m,name:text(m.id+'name',m.name),role:text(m.id+'role',m.role),image:asset(m.id+'photo',m.image)}))
  case 'faqs':return collectionDefaults.faqs.map(f=>{
   const [question,answer]=f.pages[0]==='/our-story'?['992ce6e2a92a','e38a65e7b4e6']:f.pages[0]==='/why-us'?['a8eb9327faeb','4c305c90aa18']:['241e3968fef3','34f673d88ab2']
   return {...f,question:text(question,f.question),answer:text(answer,f.answer)}
  })
  case 'testimonials':return collectionDefaults.testimonials.map(t=>t.pages.includes('/why-us')?{
   ...t,name:text('4ac401a27c57',t.name),role:text('a00c9b7b76e7',t.role),quote:text('005717499f4c',t.quote),image:asset('7bece22c12cf:'+t.id.replace('why-review-',''),t.image),
  }:t)
  case 'projects':return collectionDefaults.projects.map(p=>({
   ...p,title:text('c2d96aa321c4',p.title),description:text('01345bc68514',p.description),
   frames:p.frames.map((frame,i)=>asset('0229e7c57cf2:'+p.slug+'-'+i,frame)),
  }))
 }
}
