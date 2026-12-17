import { colorRoles,projectControlRoles } from './schema'
import { isPaintToken,type PaintRole } from './paint-colors'

// Runs only inside the private embedded editor. Compare computed paint values
// with a temporary variable probe; restore it before the browser paints.
export function createColorPreview(getPaintRoles:(target?:Element)=>PaintRole[]=()=>[]){
 let targets:Element[]=[],root:HTMLDivElement|null=null,task=0,renderFrame=0
 const properties=['backgroundColor','backgroundImage','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','boxShadow','color','fill','stroke'] as const
 const read=(element:Element)=>{
    const style=getComputedStyle(element)
    return properties.map((property,index)=>{
     if(index>=2&&index<=5){const side=['top','right','bottom','left'][index-2];if(!parseFloat(style.getPropertyValue(`border-${side}-width`))||style.getPropertyValue(`border-${side}-style`)==='none')return ''}
     if(index>=8&&!(element instanceof SVGElement))return ''
     return style[property]
    })
   }

 const probeCss=(token:string)=>{
    const special:Record<string,string>={
     '--studio-gallery':'html .works-exhibit,html .category-intro,html .exhibit-nav{background:#e917bd!important}',
     '--studio-gallery-text':'html .works-exhibit,html .category-intro{color:#e917bd!important}',
     '--studio-nav':'html .v2-nav__shell{background:#e917bd!important}'
    }
    return `html:root,html body.neuvo-studio{${token}:#e917bd!important}${special[token]||''}`
 }
 const clear=()=>{clearTimeout(task);cancelAnimationFrame(renderFrame);targets=[];root?.remove();root=null}
 const restore=(probe:HTMLStyleElement,freeze:HTMLStyleElement)=>{
  probe.remove()
  // Commit restored styles before transitions can animate from the probe color.
  void document.body.offsetWidth
  freeze.remove()
 }
 const draw=()=>{
  renderFrame=0;if(!root)return;root.replaceChildren()
  for(const element of targets){
   let rects=Array.from(element.getClientRects())
   if(!rects.length){const range=document.createRange();range.selectNodeContents(element);rects=Array.from(range.getClientRects())}
   for(const rect of rects){
   if(rect.bottom<=0||rect.top>=innerHeight||rect.right<=0||rect.left>=innerWidth)continue
   const box=document.createElement('div'),top=Math.max(3,rect.top),left=Math.max(3,rect.left),right=Math.min(innerWidth-3,rect.right),bottom=Math.min(innerHeight-3,rect.bottom)
   if(right<=left||bottom<=top)continue
   box.style.cssText=`position:fixed;pointer-events:none;left:${left}px;top:${top}px;width:${right-left}px;height:${bottom-top}px;border:2px dashed #777166;border-radius:3px;box-shadow:0 0 0 2px #F3EFE699;background:#29282214;`
   root.append(box)
  }}
 }
 const scheduleDraw=()=>{if(root&&!renderFrame)renderFrame=requestAnimationFrame(draw)}
 window.addEventListener('scroll',scheduleDraw,true);window.addEventListener('resize',scheduleDraw)
 const show=(token:unknown)=>{
  clear();if(typeof token!=='string'||!colorRoles.some(role=>role[0]===token)&&!isPaintToken(token)&&!token.startsWith('--studio-project-'))return
  task=window.setTimeout(()=>{
   const nodes=Array.from(document.querySelectorAll('body,body main *,body header *,body footer *,body .v2-nav *')).filter(node=>!node.closest('script,style,iframe,canvas,[aria-hidden="true"]'))
   const freeze=document.createElement('style'),probe=document.createElement('style');freeze.dataset.studioBrand='true';probe.dataset.studioBrand='true'
   let hits:Element[]=[]
   try{
    freeze.textContent='body,body *{transition:none!important}';document.head.append(freeze)
    const before=nodes.map(read)
    probe.textContent=probeCss(token);document.head.append(probe)
    hits=nodes.filter((node,index)=>{
     const after=read(node),ownText=Array.from(node.childNodes).some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent?.trim())
     return after.some((value,p)=>value!==before[index][p]&&(p<7||ownText||node instanceof SVGElement))
    })
   }finally{restore(probe,freeze)}
   // Prefer the outer surface to a pile of inherited, nested outlines.
   targets=hits.filter(node=>!hits.some(other=>other!==node&&other.contains(node)&&other!==document.body))
   root=document.createElement('div');root.dataset.studioColorHighlight=token;root.setAttribute('aria-hidden','true');root.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646';document.body.append(root);draw()
   window.parent.postMessage({type:'studio-color-result',token,count:targets.length},location.origin)
  },90)
 }
 const pick=(target:Element,x:number,y:number)=>{
  if(target.closest('img,video,canvas,iframe'))return []
  const chain:Element[]=[];let node:Element|null=target
  while(node&&node!==document.documentElement){chain.push(node);node=node.parentElement}
  let lettering:Element|null=null
  for(const candidate of [target,...Array.from(target.querySelectorAll('*'))]){
   if(!Array.from(candidate.childNodes).some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent?.trim()))continue
   const range=document.createRange();range.selectNodeContents(candidate)
   if(Array.from(range.getClientRects()).some(rect=>x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom)){lettering=candidate;break}
  }
  const elements=lettering?[lettering,...chain]:chain
  const freeze=document.createElement('style'),probe=document.createElement('style');freeze.dataset.studioBrand='true';probe.dataset.studioBrand='true'
  const matches:{token:string;part:string}[]=[]
  try{
   freeze.textContent='body,body *{transition:none!important}';document.head.append(freeze)
   const before=elements.map(read)
   // CMS text wrappers and SVG paths have transparent backgrounds. Probe the
   // nearest painted surface, using computed CSS colors (including rgba).
   const surface=before.findIndex(([color,image])=>image!=='none'||(
    color!=='transparent'&&!/^(?:rgba|hsla)\(.+,\s*0(?:\.0+)?\)$|\/\s*0(?:\.0+)?%?\)$/.test(color)
   ))
   const control=surface>=0&&elements[surface].matches('button,a,.featured-project__open')
   const extra=getPaintRoles(target).map(role=>[role.token])
   if(target.closest('[style*="--studio-project-"]')){const match=target.closest('[style*="--studio-project-"]')!.getAttribute('style')!.match(/--studio-project-[a-z0-9-]+/);if(match)extra.push([match[0]])}
   for(const [token] of [...colorRoles,...extra]){
    probe.textContent=probeCss(token);document.head.append(probe)
    const after=elements.map(read)
    const text=lettering&&after[0][7]!==before[0][7]
    const graphic=target instanceof SVGElement&&after[0].slice(8).some((v,i)=>v!==before[0][i+8])
    const background=surface>=0&&(after[surface][0]!==before[surface][0]||after[surface][1]!==before[surface][1])
    const border=after[0].slice(2,6).some((v,i)=>v!==before[0][i+2])
    const label=control&&after[surface][7]!==before[surface][7]
    if(text||graphic||label||background||border)matches.push({token,part:text?'Text':graphic?'Graphic':label?'Label':background?'Background':'Border'})
    probe.remove()
   }
  }finally{restore(probe,freeze)}
  // A control can also have a shared border. Keep its dedicated paints first.
  const priority=({token,part}:{token:string;part:string})=>
   (projectControlRoles.some(([key])=>key===token)?4:0)+(part==='Text'||part==='Graphic'?3:part==='Background'?2:part==='Label'?1:0)
  return matches.sort((a,b)=>priority(b)-priority(a))
 }
 return {show,pick,dispose:()=>{clear();window.removeEventListener('scroll',scheduleDraw,true);window.removeEventListener('resize',scheduleDraw)}}
}
