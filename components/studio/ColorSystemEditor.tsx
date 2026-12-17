'use client'
import { useEffect,useLayoutEffect,useState } from 'react'
import { ArrowUpRight,Info,Undo2 } from 'lucide-react'
import { colorRoles,projectControlRoles } from '@/lib/studio/schema'
import './color-system.css'

const descriptions:Record<string,string>={
 '--neuvo-border':'Muted stone borders and dividers around light surfaces.',
 '--neuvo-hover':'Dusty beige hover and selected surfaces.',
 '--studio-view-project-bg':'The button on all project detail pages.',
 '--studio-view-project-text':'The button on all project detail pages.',
 '--studio-project-back-bg':'The return link at the top of project details.',
 '--studio-project-back-text':'The return link at the top of project details.',
 '--studio-next-project-bg':'The final project panel behind the artwork.',
 '--studio-next-project-text':'The final project panel behind the artwork.',
 '--studio-work-button-bg':'Inactive tabs and controls in Work and its categories.',
 '--studio-work-button-text':'Inactive tabs and controls in Work and its categories.',
 '--studio-work-active-bg':'The current discipline and selected project on Work.',
 '--studio-work-active-text':'The current discipline and selected project on Work.',
 '--studio-category-active-bg':'The selected tab on category pages.',
 '--studio-category-active-text':'The selected tab on category pages.',
 '--studio-featured-button-bg':'The View project link over featured artwork. Its background stays translucent.',
 '--studio-featured-button-text':'The View project link over featured artwork. Its background stays translucent.',
 '--studio-gallery-text':'Headings and descriptions around the project artwork.',
 '--studio-nav-text':'Text and icons in the light navigation menu.',
 '--studio-footer':'The charcoal footer background, independent from navigation.',
 '--neuvo-brand':'The primary charcoal brand color and strong branded controls.',
 '--neuvo-crimson':'The soft sand tone in supporting surfaces.',
 '--studio-nav-border':'The border around programme links and the edge of the navigation menu.',
 '--neuvo-paper':'The main page surfaces and the tone behind the 3D hero logo. The sculpture texture and trails remain visible; model material is set in 3D & background.',
 '--neuvo-paper-raised':'Lighter panels and raised surfaces that use the raised paper color.',
 '--neuvo-paper-muted':'Quieter background panels and sections using the muted paper surface.',
 '--neuvo-text':'Main headings and body copy using the primary text color.',
 '--neuvo-text-muted':'Supporting copy, captions and descriptions using the secondary text color.',
 '--neuvo-ink':'Dark typography, controls and graphic details using the ink color.',
 '--neuvo-olive':'Champagne accents for fine details and decorative elements.',
 '--neuvo-olive-ink':'Charcoal controls and details, including some active and hover states.',
 '--neuvo-olive-highlight':'Emphasized words, highlighted headings and focus details.',
 '--studio-gallery':'The background of the selected work gallery and project collection introduction.',
 '--studio-on-dark':'Light text on the charcoal footer, strong controls and artwork captions.',
 '--studio-nav-active':'The selected main-navigation surface, independent from the menu background.',
 '--studio-nav-active-text':'Text and icons inside the active navigation highlight.',
 '--studio-service-brand':'The Branding, Web, Logo and Graphic & Motion pills in the homepage services diagram.',
 '--studio-service-product':'The UI/UX and App pills in the homepage services diagram. Independent from Brand service pills.',
 '--studio-nav':'The navigation menu background, including its curved shoulders.'
}
const groups=[
 {id:'surfaces',label:'Surfaces',tokens:['--neuvo-paper','--neuvo-paper-raised','--neuvo-paper-muted','--neuvo-border']},
 {id:'text',label:'Text',tokens:['--neuvo-text','--neuvo-text-muted','--neuvo-ink']},
 {id:'accents',label:'Accents',tokens:['--neuvo-hover','--neuvo-brand','--neuvo-crimson','--neuvo-olive','--neuvo-olive-ink','--neuvo-olive-highlight','--studio-service-brand','--studio-service-product']},
 {id:'work',label:'Work & navigation',tokens:['--studio-gallery','--studio-gallery-text','--studio-nav-text','--studio-footer','--studio-on-dark','--studio-nav','--studio-nav-border','--studio-nav-active','--studio-nav-active-text']},
 {id:'controls',label:'Project controls',tokens:projectControlRoles.map(([token])=>String(token))}
]
const groupFor=(token:string)=>groups.find(group=>group.tokens.includes(token))!.id
export type ColorSelection={id:number;matches:{token:string;part:string}[]}
function focusColorField(token:string){const card=document.querySelector<HTMLElement>(`[data-color-token="${CSS.escape(token)}"]`);card?.scrollIntoView({block:'nearest',behavior:'auto'});card?.querySelector<HTMLInputElement>('input:not([type=color])')?.focus({preventScroll:true})}
function HexColorInput({value,label,onChange}:{value:string;label:string;onChange:(value:string)=>void}){
 const [draft,setDraft]=useState(value)
 useEffect(()=>setDraft(value),[value])
 return <input aria-label={label+' hex'} value={draft} pattern="#[0-9a-fA-F]{6}" maxLength={7} spellCheck={false} onBlur={()=>{if(!/^#[\da-f]{6}$/i.test(draft))setDraft(value)}} onChange={event=>{setDraft(event.target.value);if(/^#[\da-f]{6}$/i.test(event.target.value))onChange(event.target.value)}}/>
}
export function ColorSystemEditor({colors,onChange,onReset,onPreview,result,selection}:{colors:Record<string,string>;onChange:(token:string,value:string)=>void;onReset:(token:string)=>void;onPreview:(token:string|null)=>void;result:{token:string;count:number}|null;selection:ColorSelection|null}){
 const [hover,setHover]=useState<string|null>(null),[focus,setFocus]=useState<string|null>(null),[pinned,setPinned]=useState<string|null>(null)
 const [category,setCategory]=useState('surfaces')
 const [focusRequest,setFocusRequest]=useState<string|null>(null)
 useLayoutEffect(()=>{if(focusRequest){focusColorField(focusRequest);setFocusRequest(null)}},[focusRequest,category])
 const active=hover||focus||pinned
 const chooseColor=(token:string)=>{setCategory(groupFor(token));setHover(null);setFocus(token);setPinned(token);setFocusRequest(token)}
 useEffect(()=>{onPreview(active);return()=>onPreview(null)},[active,onPreview])
 useEffect(()=>{const token=selection?.matches[0]?.token;if(token&&colorRoles.some(role=>role[0]===token)){setCategory(groupFor(token));setHover(null);setFocus(token);setPinned(token);setFocusRequest(token)}},[selection])
 return <div className="studio-group studio-color-system" onKeyDown={event=>{if(event.key==='Escape'){setPinned(null);setFocus(null);setHover(null)}}}><div className="studio-colors-heading"><h2>Colors</h2><p>Click an element to find its color. Switch off Find colors to browse menus and links.</p></div><button type="button" className="studio-hero-color" onClick={()=>chooseColor('--neuvo-paper')}><span>Edit hero background<small>Uses Page background</small></span><ArrowUpRight size={18}/></button><div className="studio-color-categories" role="group" aria-label="Color categories">{groups.map(group=><button type="button" key={group.id} aria-pressed={category===group.id} onClick={()=>{setCategory(group.id);setHover(null);setFocus(null);setPinned(null)}}>{group.label}</button>)}</div><p className="studio-color-preview-status" role="status">{active?`Previewing ${colorRoles.find(role=>role[0]===active)?.[1].toLowerCase()}.`:'Hover a swatch to see where it is used.'}</p>{colorRoles.filter(role=>groups.find(group=>group.id===category)!.tokens.includes(role[0])).map(([token,label,fallback])=>{
  const expanded=active===token&&(pinned===token||focus===token),id=`color-info-${token}`,value=colors[token]||colors[({'--studio-nav-active':'--neuvo-paper-raised','--studio-nav-active-text':'--neuvo-text','--studio-service-brand':'--neuvo-olive-ink','--studio-service-product':'--neuvo-olive-ink'} as Record<string,string>)[token]]||fallback
  return <div data-color-token={token} className={'studio-color-card'+(active===token?' is-active':'')} key={token} onPointerMove={event=>{if(event.pointerType==='mouse'){setFocus(null);setHover(token)}}} onPointerLeave={()=>setHover(null)} onFocusCapture={()=>{setHover(null);setFocus(token)}} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setFocus(null)}}>
   <div className="studio-color-card__heading"><label htmlFor={token}>{label}</label><button type="button" aria-label={'About '+label} aria-expanded={expanded} aria-controls={id} onClick={()=>{if(pinned===token){setPinned(null);setFocus(null);setHover(null)}else setPinned(token)}}><Info size={17}/></button></div>
   <div className="studio-color studio-color-card__controls"><input type="color" id={token} value={value} onChange={event=>onChange(token,event.target.value)} aria-describedby={expanded?id:undefined}/><HexColorInput value={value} label={label} onChange={color=>onChange(token,color)}/><button type="button" aria-label={'Reset '+label} onClick={()=>onReset(token)}><Undo2 size={15}/></button></div>
   {expanded&&<div id={id} className="studio-color-card__info"><p>{descriptions[token]}</p>{selection?.matches.some(item=>item.token===token)&&<div className="studio-color-matches"><strong>Selected from preview</strong>{selection.matches.filter(item=>item.token!==token&&colorRoles.some(role=>role[0]===item.token)).map(item=><button key={item.token} onClick={()=>{chooseColor(item.token)}}>Edit {colorRoles.find(role=>role[0]===item.token)?.[1]} · {item.part.toLowerCase()}</button>)}</div>}<span role="status">{result?.token===token?(result.count?`${result.count} affected ${result.count===1?'area':'areas'} on this page. Outlined areas may be further down the preview.`:'No affected areas in this page’s current state. Try another page or open its menu.'): 'Finding affected areas…'}</span><small>Highlights are temporary. Hovering does not edit your colors.</small></div>}
  </div>
 })}</div>
}
