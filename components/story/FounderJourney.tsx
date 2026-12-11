'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function FounderJourney({children}:{children:ReactNode}) {
 const root=useRef<HTMLElement>(null)
 const reduced=useReducedMotion()
 useLayoutEffect(()=>{
  if(!root.current||reduced)return
  gsap.registerPlugin(ScrollTrigger)
  const context=gsap.context(()=>{
   gsap.fromTo('.founder-portrait',{autoAlpha:0,rotationY:-65,rotationX:12,y:36,transformPerspective:1000,transformOrigin:'50% 50%'},{autoAlpha:1,rotationY:0,rotationX:0,y:0,duration:.85,stagger:{each:.09,from:'center'},ease:'power3.out',scrollTrigger:{trigger:root.current!.querySelector('.founder-portrait-chapter'),start:'top 80%',once:true}})
  },root)
  return()=>context.revert()
 },[reduced])
 return <section ref={root} id="founder-introduction" className="founder-story founder-story--flow font-grotesk" aria-labelledby="story-origin-title">{children}</section>
}

/** Natural document scroll draws a single thread between the story's actual milestones. */
export function FounderPath({children}:{children:ReactNode}) {
 const root=useRef<HTMLDivElement>(null)
 const reduced=useReducedMotion()
 useLayoutEffect(()=>{
  const element=root.current
  if(!element)return
  gsap.registerPlugin(ScrollTrigger)
  const path=element.querySelector<SVGPathElement>('.founder-thread__fill')!
  const base=element.querySelector<SVGPathElement>('.founder-thread__base')!
  const head=element.querySelector<SVGCircleElement>('.founder-thread__head')!
  const nodes=Array.from(element.querySelectorAll<HTMLElement>('[data-story-node]'))
  let points:Array<{x:number;y:number}>=[]
  let leadY=0
  let pathLength=0
  let pathSamples:Array<{x:number;y:number}>=[]
  const splits:Array<{original:Text;inserted:Node[]}>=[]
  const measure=()=>{
   const rect=element.getBoundingClientRect()
   points=nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.left+r.width/2-rect.left,y:r.top+r.height/2-rect.top}})
   if(!points.length)return
   leadY=Math.max(8,points[0].y-160)
   let d=`M ${points[0].x} ${leadY} C ${points[0].x-24} ${leadY+32}, ${points[0].x+24} ${points[0].y-32}, ${points[0].x} ${points[0].y}`
   points.slice(1).forEach((point,i)=>{
    const previous=points[i],distance=point.y-previous.y
    const bend=innerWidth<768?0:Math.min(160,rect.width*.13)*(i%2===0?1:-1)
    d+=` C ${previous.x+bend} ${previous.y+distance*.38}, ${point.x-bend} ${point.y-distance*.38}, ${point.x} ${point.y}`
   })
   path.setAttribute('d',d);base.setAttribute('d',d)
   pathLength=path.getTotalLength()
   // Read SVG geometry only when layout changes, never during a scroll frame.
   pathSamples=Array.from({length:513},(_,i)=>{
    const point=path.getPointAtLength(pathLength*i/512)
    return {x:point.x,y:point.y}
   })
   path.style.strokeDasharray=String(pathLength)
   if(reduced)path.style.strokeDashoffset='0'
  }
  measure()
  const context=gsap.context(()=>{
   if(reduced){nodes.forEach(node=>node.dataset.reached='true');return}
   // Inner text fragments are controlled by the same playhead as the path;
   // the surrounding content stays in normal flow and remains accessible.
   const groups=[
    Array.from(element.querySelectorAll<HTMLElement>('.founder-origin-title>*,.founder-origin-copy>p')),
    ...Array.from(element.querySelectorAll<HTMLElement>('.founder-contribution__copy')).map(copy=>Array.from(copy.children) as HTMLElement[]),
    Array.from(element.querySelectorAll<HTMLElement>('.founder-route-resolution>p,.founder-route-final>p'))
   ]
   const reveals=groups.map(group=>{
    const words:HTMLElement[]=[]
    const strokes=group.flatMap(block=>Array.from(block.querySelectorAll<SVGPathElement>('[data-ink-stroke]')))
    group.forEach(block=>{
     if(block.querySelector('[data-handwriting]'))return
     const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT)
     const texts:Text[]=[]
     let node:Node|null
     while((node=walker.nextNode()))if(node.textContent?.trim())texts.push(node as Text)
     texts.forEach(original=>{
      const fragment=document.createDocumentFragment()
      const inserted:Node[]=[]
      original.textContent!.split(/(\s+)/).filter(Boolean).forEach(token=>{
       if(/^\s+$/.test(token)){
        const space=document.createTextNode(token);fragment.append(space);inserted.push(space);return
       }
       const mask=document.createElement('span'),word=document.createElement('span')
       mask.className='founder-word-mask';word.className='founder-word'
       word.textContent=token;mask.append(word);fragment.append(mask);inserted.push(mask);words.push(word)
      })
      original.replaceWith(fragment);splits.push({original,inserted})
     })
    })
    const reveal=gsap.timeline({paused:true})
    // One pen at a time, at a consistent travel speed through each curve.
    // The complete heading keeps its existing .8-unit scroll window.
    const inkLength=strokes.reduce((sum,stroke)=>sum+Number(stroke.dataset.inkLength),0)
    let penTime=0
    strokes.forEach(stroke=>{
     const duration=Number(stroke.dataset.inkLength)/inkLength*.8
     reveal.fromTo(stroke,{strokeDashoffset:1,visibility:'hidden'},
      {strokeDashoffset:0,visibility:'visible',autoRound:false,duration,ease:'none'},penTime)
     penTime+=duration
    })
    if(words.length)reveal.fromTo(words,{yPercent:110},{yPercent:0,duration:.22,stagger:{amount:.78},ease:'power2.out'},strokes.length?.15:0)
    return {timeline:reveal,progress:-1}
   })
   measure()
   gsap.fromTo(path,{strokeDashoffset:()=>pathLength},{strokeDashoffset:0,autoRound:false,ease:'none',
    onUpdate:()=>{
     const length=pathLength
     const progress=1-parseFloat(path.style.strokeDashoffset||String(length))/length
     const sample=Math.max(0,Math.min(1,progress))*512
     const index=Math.min(511,Math.floor(sample)),fraction=sample-index
     const a=pathSamples[index],b=pathSamples[index+1]
     const point={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction}
     head.setAttribute('cx',String(point.x));head.setAttribute('cy',String(point.y))
     nodes.forEach((node,i)=>{const reached=String(point.y>=points[i].y-2);if(node.dataset.reached!==reached)node.dataset.reached=reached})
     reveals.forEach((reveal,i)=>{
      const to=points[i].y
      const previous=i===0?leadY:points[i-1].y
      const from=previous+(to-previous)*.05
      const progress=Math.max(0,Math.min(1,(point.y-from)/Math.max(1,to-from)))
      if(reveal.progress!==progress){reveal.progress=progress;reveal.timeline.progress(progress)}
     })
    },scrollTrigger:{
    trigger:element,start:()=>`top+=${leadY} center`,end:()=>`top+=${points.at(-1)?.y||element.offsetHeight} center`,scrub:true,invalidateOnRefresh:true,onRefreshInit:measure
   }})
   gsap.utils.toArray<HTMLElement>('.founder-contribution__monogram',element).forEach(mark=>{
    gsap.fromTo(mark,{y:28},{y:-28,ease:'none',scrollTrigger:{trigger:mark.parentElement,start:'top bottom',end:'bottom top',scrub:.5}})
   })
  },element)
  let frame=0,alive=true
  const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{measure();ScrollTrigger.refresh()})})
  observer.observe(element)
  document.fonts.ready.then(()=>{if(alive){measure();ScrollTrigger.refresh()}})
  return()=>{
   alive=false;cancelAnimationFrame(frame);observer.disconnect();context.revert()
   splits.forEach(({original,inserted})=>{const first=inserted[0];if(first?.parentNode){first.parentNode.insertBefore(original,first);inserted.forEach(node=>node.parentNode?.removeChild(node))}})
  }
 },[reduced])
 return <div ref={root} className="founder-origin-route">
  <svg className="founder-thread" aria-hidden="true"><path className="founder-thread__base"/><path className="founder-thread__fill"/><circle className="founder-thread__head" r="4"/></svg>
  {children}
 </div>
}
