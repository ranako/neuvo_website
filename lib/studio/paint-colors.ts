/** Colors authored outside the shared palette, bound to safe CSS custom properties.
 * IDs depend on selector/property/original paint, never bundle names or preview DOM wrappers. */
export type PaintRole={token:string;label:string;fallback:string;section:string;selector:string;property:string}
export const isPaintToken=(token:string)=>/^--studio-paint-[a-z0-9]+$/.test(token)
const hash=(value:string)=>{let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return(h>>>0).toString(36)}
const paintProperty=(name:string)=>/^(?:background(?:-color|-image)?|color|fill|stroke|border(?:-(?:top|right|bottom|left))?(?:-color)?|outline(?:-color)?|box-shadow|text-shadow|caret-color|accent-color|--[\w-]+)$/.test(name)
const literal= /#[\da-f]{3,8}\b|(?:rgba?|hsla?)\([^()]*\)|\b(?:white|black|red|blue|green|gray|grey|ivory|beige|olive|silver|gold|navy|pink|orange|purple)\b/gi
const label=(property:string)=>property.startsWith('--')?property.slice(2).replace(/-/g,' '):/background/.test(property)?'Background':/shadow/.test(property)?'Shadow':/border|outline/.test(property)?'Border':/fill|stroke/.test(property)?'Graphic':'Text'
export function createPaintColors(){
 const originals=new WeakMap<CSSStyleDeclaration,Map<string,string>>()
 const registry=new Map<string,PaintRole>(),rules=new Map<string,string>()
 const canvas=document.createElement('canvas').getContext('2d')!
 const colors=new Map<string,{hex:string;alpha:number}>()
 const normalize=(input:string)=>{
  if(colors.has(input))return colors.get(input)!
  canvas.fillStyle='#010203';canvas.fillStyle=input
  const resolved=canvas.fillStyle
  let hex=resolved,alpha=1
  if(resolved.startsWith('rgba')){const channels=resolved.match(/[\d.]+/g)!.map(Number);hex='#'+channels.slice(0,3).map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');alpha=channels[3]}
  if(hex.length===9){alpha=parseInt(hex.slice(7),16)/255;hex=hex.slice(0,7)}
  const result={hex,alpha};colors.set(input,result);return result
 }
 const bind=(style:CSSStyleDeclaration,selector:string)=>{
  if(!originals.has(style))originals.set(style,new Map())
  const saved=originals.get(style)!
  for(const property of Array.from(style)){
   if(!paintProperty(property)||isPaintToken(property)||property.startsWith('--font')||property.startsWith('--neuvo-')||property.startsWith('--studio-'))continue
   let original=saved.get(property)
   if(!original){original=style.getPropertyValue(property);if(original.includes('--studio-paint-'))continue;saved.set(property,original)}
   // A shared brand variable already exposes its fallback through Brand Studio.
   const protectedRanges: [number,number][]=[]
   const starts=/(?:var|url)\(/g;let start:RegExpExecArray|null
   while((start=starts.exec(original))){let depth=1,end=start.index+start[0].length;for(;end<original.length&&depth;end++){if(original[end]==='(')depth++;if(original[end]===')')depth--}protectedRanges.push([start.index,end]);starts.lastIndex=end}
   const transformed=original.replace(literal,(value,offset:number)=>{
    if(protectedRanges.some(([a,b])=>offset>=a&&offset<b)||original!.slice(Math.max(0,offset-5),offset).includes('url('))return value
    const {hex,alpha}=normalize(value);if(!/^#[\da-f]{6}$/i.test(hex)||alpha===0)return value
    const token='--studio-paint-'+hash(selector+'|'+property+'|'+value.toLowerCase())
    registry.set(token,{token,label:label(property),fallback:hex,section:'Page details',selector,property});rules.set(token,selector)
    return alpha===1?`var(${token},${value})`:`color-mix(in srgb,var(${token},${hex}) ${+(alpha*100).toFixed(3)}%,transparent)`
   })
   if(transformed!==original)style.setProperty(property,transformed,style.getPropertyPriority(property))
  }
 }
 const walk=(list:CSSRuleList)=>{for(const rule of Array.from(list)){
  if(rule instanceof CSSStyleRule)bind(rule.style,rule.selectorText)
  else if('cssRules'in rule){try{walk((rule as CSSGroupingRule).cssRules)}catch{}}
 }}
 const identity=(element:Element)=>{
  const parts:string[]=[];let node:Element|null=element
  while(node&&node!==document.body){
   if(node.id){parts.unshift('#'+CSS.escape(node.id));break}
   const classes=Array.from(node.classList).filter(name=>!name.startsWith('__')&&!/active|visible|pressed|hover/.test(name)).slice(0,2)
   const siblings=node.parentElement?Array.from(node.parentElement.children).filter(child=>child.tagName===node!.tagName):[]
   parts.unshift(node.tagName.toLowerCase()+classes.map(name=>'.'+CSS.escape(name)).join('')+`:nth-of-type(${Math.max(1,siblings.indexOf(node)+1)})`);node=node.parentElement
  }
  return parts.join('>')
 }
 const attributeOriginals=new WeakMap<Element,Map<string,string>>()
 const refresh=()=>{
  for(const sheet of Array.from(document.styleSheets)){
   if((sheet.ownerNode as Element|null)?.hasAttribute?.('data-studio-brand'))continue
   try{walk(sheet.cssRules)}catch{/* Cross-origin font stylesheets cannot be edited. */}
  }
  for(const node of Array.from(document.querySelectorAll<HTMLElement>('main [style],header[style],footer[style]'))){
   if(node.closest('.studio-app,[data-studio-color-highlight]'))continue
   if(Array.from(node.style).some(property=>paintProperty(property)&&!property.startsWith('--'))){const section=node.closest('section,header,footer')||document.body;const key=hash(identity(section)+'|'+node.tagName+'|'+Array.from(node.classList).filter(name=>!/^is-|active|visible/.test(name)).join('.'));node.dataset.studioInlinePaint=key;bind(node.style,'[data-studio-inline-paint=\"'+key+'\"]')}
  }
  for(const node of Array.from(document.querySelectorAll('main svg [fill],main svg [stroke]'))){
   if(!attributeOriginals.has(node))attributeOriginals.set(node,new Map())
   for(const property of ['fill','stroke']){
    const value=attributeOriginals.get(node)!.get(property)||node.getAttribute(property)
    if(!value||value.includes('--studio-paint-')||!/^(?:#[\da-f]{3,8}|(?:rgba?|hsla?)\([^()]*\)|white|black|red|blue|green)$/i.test(value))continue
    attributeOriginals.get(node)!.set(property,value)
    const temporary=document.createElement('span').style;temporary.setProperty(property,value)
    const scope=node.closest('section,header,footer')||node.closest('svg')||node
    const group=hash(identity(scope)+'|'+property+'|'+value)
    node.setAttribute('data-studio-paint-'+property,group)
    bind(temporary,'[data-studio-paint-'+property+'=\"'+group+'\"]');node.setAttribute(property,temporary.getPropertyValue(property))
   }
  }
 }
 const candidates=(target?:Element)=>{
  const found:PaintRole[]=[]
  const nodesFor=new Map<string,Element[]>()
  for(const role of registry.values()){
   const selector=rules.get(role.token)!.replace(/::[\w-]+(?:\([^)]*\))?/g,'').replace(/:(?:hover|active|focus-visible|focus-within|focus|visited)/g,'')
   try{
    const nodes=target?[target,...Array.from((function*(node:Element){let parent=node.parentElement;while(parent){yield parent;parent=parent.parentElement}})(target))].filter(node=>node.matches(selector)):Array.from(document.querySelectorAll(selector))
    const node=nodes.find(element=>!element.closest('.studio-app,[data-studio-color-highlight]'))
    if(!node)continue
    const section=node.closest('section,footer,nav,header')
    const title=section?.querySelector('h1,h2')?.textContent?.replace(/\s+/g,' ').trim().slice(0,65)
    const name=section?.id||section?.classList[0]||node.closest('main>div')?.classList[0]||'Page details'
    nodesFor.set(role.token,nodes.slice(0,6))
    const detail=node.matches('h1,h2,h3,h4')?'Heading':node.matches('button,[role=button]')?'Button':node.matches('a')?'Link':node.matches('input,textarea,select')?'Field':node.matches('p')?'Body':node.matches('section,footer,nav,header')?'Section':'Panel'
    const sample=node.matches('h1,h2,h3,h4,button,a,p')?node.textContent?.replace(/\s+/g,' ').trim().slice(0,36):''
    found.push({...role,section:title||name.replace(/[-_]/g,' '),label:detail+' '+role.label.toLowerCase()+(sample?' · '+sample:'')})
   }catch{/* Transient pseudo selectors may not support querySelector. */}
  }
  for(const node of Array.from(document.querySelectorAll('[style*="--studio-project-"]'))){
   const match=node.getAttribute('style')?.match(/(--studio-project-([a-z0-9-]+)),(#[a-f0-9]{6})/i)
   if(match&&(!target||node.contains(target)||target.contains(node))){nodesFor.set(match[1],[node]);found.push({token:match[1],label:'Project background · '+match[2].replace(/-/g,' '),fallback:match[3],section:'Project artwork',selector:'[style*="'+match[1]+'"]',property:'background-color'})}
  }
  const unique=Array.from(new Map(found.map(role=>[role.token,role])).values())
  if(target)return unique
  // Keep the editor focused on actual paints, not declarations overridden by
  // other selectors or colors belonging only to inactive media/hover states.
  const root=document.documentElement
  const readPaint=(node:Element)=>[null,'::before','::after'].map(pseudo=>{
   const style=getComputedStyle(node,pseudo)
   if(pseudo&&(style.content==='none'||style.content==='normal'))return ''
   return [style.backgroundColor,style.backgroundImage,style.boxShadow,style.textShadow,node.textContent?.trim()?style.color:'',...['top','right','bottom','left'].map(side=>parseFloat(style.getPropertyValue('border-'+side+'-width'))?style.getPropertyValue('border-'+side+'-color'):''),node instanceof SVGElement?style.fill+' '+style.stroke:''].join('|')
  }).join('|')
  const freeze=document.createElement('style');freeze.dataset.studioBrand='true';freeze.textContent='body,body *{transition:none!important}'
  document.head.append(freeze)
  try{return unique.filter(role=>{
   const nodes=nodesFor.get(role.token)||[]
   const before=nodes.map(readPaint),value=root.style.getPropertyValue(role.token),priority=root.style.getPropertyPriority(role.token)
   root.style.setProperty(role.token,'#e917bd','important')
   const used=nodes.some((node,index)=>readPaint(node)!==before[index])
   if(value)root.style.setProperty(role.token,value,priority);else root.style.removeProperty(role.token)
   return used
  })}finally{freeze.remove()}
 }
 return{refresh,candidates}
}
