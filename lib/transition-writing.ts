import { transitionGlyphs } from './transition-writing-data'

type InkStroke={element:SVGElement;length:number;letter:number}
const ns='http://www.w3.org/2000/svg'
const node=(tag:string,attributes:Record<string,string>)=>{const element=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attributes))element.setAttribute(key,value);return element}
/** Caveat handwriting revealed along smoothed, precomputed pen centerlines. */
export function createWrittenTitle(label:string){
 const title=node('svg',{class:'route-curtain__name',role:'presentation'}),defs=node('defs',{}),ink:InkStroke[]=[]
 title.append(defs)
 const prefix=`route-ink-${crypto.randomUUID()}`,lines:string[]=[]
 for(const word of label.split(/\s+/)){const last=lines.length-1;if(last<0||lines[last].length+word.length>20)lines.push(word);else lines[last]+=' '+word}
 title.setAttribute('viewBox',`0 0 1200 ${lines.length*290}`)
 const glyphFor=(char:string)=>transitionGlyphs[char as keyof typeof transitionGlyphs]||transitionGlyphs[char.normalize('NFD').replace(/[\u0300-\u036f]/g,'') as keyof typeof transitionGlyphs]||transitionGlyphs['?']
 let letter=0
 for(const [row,line] of lines.entries()){
  const characters=Array.from(line),width=characters.reduce((sum,char)=>sum+glyphFor(char).advance-1,1),scale=Math.min(4,1100/width)
  let x=(1200-width*scale)/2
  for(const char of characters){
   const glyph=glyphFor(char)
   if(glyph.d){
    const id=`${prefix}-${letter}`,group=node('g',{transform:`translate(${x},${row*290+240-90*scale}) scale(${scale})`})
    const mask=node('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:'-40',y:'-40',width:'240',height:'220'})
    for(const stroke of glyph.strokes){
     const path=node('path',{d:stroke.d,fill:'none',stroke:'white','stroke-width':String(stroke.width),'stroke-linecap':'round','stroke-linejoin':'round',pathLength:'1','stroke-dasharray':'1 1','stroke-dashoffset':'1',class:'route-curtain__pen'})
     path.style.visibility='hidden';mask.append(path);ink.push({element:path,length:Math.max(8,stroke.length),letter})
    }
    defs.append(mask);group.append(node('path',{d:glyph.d,fill:'currentColor',mask:`url(#${id})`,class:'route-curtain__written-glyph'}));title.append(group);letter++
   }
   x+=(glyph.advance-1)*scale
  }
 }
 const duration=Math.min(1600,Math.max(1000,letter*78))
 const weights=Array.from({length:letter},(_,index)=>Math.pow(ink.filter(stroke=>stroke.letter===index).reduce((sum,stroke)=>sum+stroke.length,0),.75))
 const totalWeight=weights.reduce((sum,weight)=>sum+weight,0),strokes:{element:SVGElement;at:number;duration:number}[]=[]
 let at=0
 for(let index=0;index<letter;index++){
  const pen=ink.filter(stroke=>stroke.letter===index),length=pen.reduce((sum,stroke)=>sum+stroke.length,0),budget=(duration-letter*8)*weights[index]/totalWeight
  for(const stroke of pen){const time=Math.max(8,budget*stroke.length/length);strokes.push({element:stroke.element,at,duration:time});at+=time-2}
  at+=10
 }
 return {title,strokes}
}
