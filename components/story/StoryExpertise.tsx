'use client'

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Code, Compass, PenNib, UsersThree } from '@phosphor-icons/react'
import { StoryReveal } from './StoryReveal'
import { ExpertiseIllustration } from './ExpertiseIllustration'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Observer } from 'gsap/Observer'
import './story-bring.css'

const expertise = [
 {name:'Strategy',hint:'Find the direction.',icon:Compass,title:'A direction worth following.',description:'Before anything takes shape, we get clear on what matters: your audience, your ambition, and the idea that connects them.',items:['Brand Strategy','Brand Positioning','Creative Strategy','Audience & Market Research','Digital Strategy'],href:'/services/branding',cta:'Explore branding'},
 {name:'Design',hint:'Give the idea its character.',icon:PenNib,title:'An idea you can recognise.',description:'We turn a clear point of view into identities and experiences with a character of their own. Every detail carries the same idea.',items:['Brand Identity','Digital Experience Design','Art Direction','Logo Design','Graphic & Motion Design'],href:'/services/graphic-motion-design',cta:'Explore creative work'},
 {name:'Technology',hint:'Make it work beautifully.',icon:Code,title:'Good thinking, made useful.',description:'Design comes to life through considered technology. We build experiences that feel natural to use and are ready for what comes next.',items:['Web Development','Digital Product Design','Design Systems','Interactive Experiences','Creative Technology'],href:'/services/web-design-development',cta:'Explore development'},
 {name:'Partnership',hint:'Keep the conversation open.',icon:UsersThree,title:'Your perspective belongs here.',description:'The best work comes from a shared understanding. We keep you close to the process, from the first conversation to the final handover.',items:['Discovery','Consultation','Collaboration','Partnership','Growth'],href:'/contact',cta:'Start a conversation'},
]

const studyColors=['#c4cbb8','#e6e2d8','#cbd3c5','#d8dccd']
type StudyMotion={direction:number;instant:boolean}
const artworkTransition={
 enter:({direction}:StudyMotion)=>({opacity:0,y:direction*28,scale:.965}),
 center:({instant}:StudyMotion)=>({opacity:1,y:0,scale:1,transition:{duration:instant?0:.65,ease:[.23,1,.32,1]}}),
 exit:({direction,instant}:StudyMotion)=>({opacity:0,y:instant?0:direction*-18,scale:instant?1:1.025,transition:{duration:instant?0:.3,ease:[.4,0,.2,1]}}),
}

function DisciplineCopy({item,index,instant}:{item:typeof expertise[number];index:number;instant:boolean}) {
 const present=useIsPresent()
 return <motion.div className="story-bring-copy" aria-hidden={!present} initial={instant?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} variants={{exit:(skip:boolean)=>({opacity:0,y:skip?0:-6,transition:{duration:skip?0:.18}})}} exit="exit" transition={{duration:instant?0:.45,ease:[.23,1,.32,1]}}>
  <p className="story-bring-label"><span>0{index+1} / {item.name}</span><span>Neuvo Haus</span></p><h3>{item.title}</h3><p className="story-bring-description">{item.description}</p><ul>{item.items.map((value,i)=><li key={value}><span>0{i+1}</span>{value}</li>)}</ul><Link className="story-text-link" href={item.href} tabIndex={present?undefined:-1}>{item.cta}<ArrowUpRight size={20} aria-hidden="true"/></Link>
 </motion.div>
}

export function StoryExpertise() {
 const [active,setActive]=useState(0)
 const [instant,setInstant]=useState(false)
 const [direction,setDirection]=useState(1)
 const tabs=useRef<Array<HTMLButtonElement|null>>([])
 const root=useRef<HTMLElement>(null)
 const current=useRef(0)
 const select=useRef<(index:number)=>void>(()=>{})
 const reduced=useReducedMotion()
 const noMotion=!!reduced||instant
 const studyMotion={direction,instant:noMotion}
 const item=expertise[active]
 const choose=(index:number,keyboard=false)=>{if(index===current.current)return;setDirection(index>current.current?1:-1);current.current=index;setInstant(keyboard);setActive(index)}
 select.current=index=>choose(index)
 useLayoutEffect(()=>{
  if(reduced || !root.current)return
  gsap.registerPlugin(ScrollTrigger,Observer)
  const media=gsap.matchMedia()
  media.add('(min-width:1024px) and (min-height:700px)',()=>{
   let locked=false,armed=true,busyUntil=0
   let armCall:gsap.core.Tween|undefined
   const lock=(value:boolean)=>{locked=value;window.dispatchEvent(new CustomEvent('neuvo:scroll-lock',{detail:value}))}
   const leave=(direction:number)=>{observer.disable();lock(false);window.scrollTo({top:direction>0?pin.end+4:pin.start-4,behavior:'instant'})}
   const step=(direction:number)=>{
    if(!armed || performance.now()<busyUntil)return
    armed=false
    const next=current.current+direction
    if(next<0 || next>=expertise.length){leave(direction);return}
    busyUntil=performance.now()+650
    select.current(next)
   }
   const observer=Observer.create({target:window,type:'wheel,touch',preventDefault:true,wheelSpeed:-1,tolerance:18,onStopDelay:.22,onStop:()=>{armed=true},onUp:()=>step(1),onDown:()=>step(-1),ignore:'[role="dialog"],.v2-nav'})
   observer.disable()
   const enter=(self:ScrollTrigger)=>{if(locked)return;armed=false;busyUntil=performance.now()+250;lock(true);window.scrollTo({top:self.start+1,behavior:'instant'});observer.enable();armCall?.kill();armCall=gsap.delayedCall(.25,()=>{armed=true})}
   const pin=ScrollTrigger.create({trigger:root.current,pin:true,start:'top top',end:'+=64',anticipatePin:1,invalidateOnRefresh:true,onEnter:enter,onEnterBack:enter,onLeave:()=>{observer.disable();if(locked)lock(false)},onLeaveBack:()=>{observer.disable();if(locked)lock(false)}})
   const escape=(event:globalThis.KeyboardEvent)=>{if(locked && (event.key==='Escape'||event.key==='Tab'))leave(1)}
   document.addEventListener('keydown',escape)
   return()=>{armCall?.kill();document.removeEventListener('keydown',escape);observer.kill();pin.kill();if(locked)lock(false)}
  })
  let alive=true
  document.fonts.ready.then(()=>{if(alive)ScrollTrigger.refresh()})
  return()=>{alive=false;media.revert()}
 },[reduced])
 useLayoutEffect(()=>{
  const element=root.current
  if(!element || reduced)return
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.fromTo('.story-bring-art-scroll',{y:16},{y:-16,ease:'none',scrollTrigger:{trigger:element,start:'top bottom',end:'bottom top',scrub:true}})
  },element)
  media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',()=>{
   const figure=element.querySelector<HTMLElement>('.story-bring-visual')!
   const layer=element.querySelector<HTMLElement>('.story-bring-art-pointer')!
   const x=gsap.quickTo(layer,'x',{duration:.55,ease:'power3.out'})
   const y=gsap.quickTo(layer,'y',{duration:.55,ease:'power3.out'})
   const rotateX=gsap.quickTo(layer,'rotationX',{duration:.55,ease:'power3.out'})
   const rotateY=gsap.quickTo(layer,'rotationY',{duration:.55,ease:'power3.out'})
   let bounds=figure.getBoundingClientRect(),hovering=false
   const measure=()=>{bounds=figure.getBoundingClientRect()}
   const enter=()=>{hovering=true;measure()}
   const scroll=()=>{if(hovering)measure()}
   const move=(event:PointerEvent)=>{
    if(event.pointerType!=='mouse')return
    const px=gsap.utils.clamp(-.5,.5,(event.clientX-bounds.left)/bounds.width-.5)
    const py=gsap.utils.clamp(-.5,.5,(event.clientY-bounds.top)/bounds.height-.5)
    x(px*18);y(py*12);rotateX(-py*4);rotateY(px*5)
   }
   const reset=()=>{hovering=false;x(0);y(0);rotateX(0);rotateY(0)}
   figure.addEventListener('pointerenter',enter)
   figure.addEventListener('pointermove',move,{passive:true})
   figure.addEventListener('pointerleave',reset)
   const resize=new ResizeObserver(measure);resize.observe(figure)
   window.addEventListener('scroll',scroll,{passive:true})
   return()=>{resize.disconnect();figure.removeEventListener('pointerenter',enter);figure.removeEventListener('pointermove',move);figure.removeEventListener('pointerleave',reset);window.removeEventListener('scroll',scroll)}
  },element)
  return()=>media.revert()
 },[reduced])
 const onKey=(event:KeyboardEvent<HTMLButtonElement>,index:number)=>{
  let next=index
  if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%expertise.length
  else if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index+expertise.length-1)%expertise.length
  else if(event.key==='Home')next=0
  else if(event.key==='End')next=expertise.length-1
  else return
  event.preventDefault();choose(next,true);tabs.current[next]?.focus()
 }
 return <section ref={root} className="story-expertise story-bring" aria-labelledby="story-expertise-title" data-active={active}>
  <StoryReveal className="story-bring-heading"><p className="story-kicker">02 / What we bring</p><div><h2 id="story-expertise-title">The right minds.<br /><span>Around one idea.</span></h2><p>Strategy, creative and technology in conversation.{' '}<br />A connected approach from the start.</p></div></StoryReveal>
  <div className="story-bring-tabs" role="tablist" aria-label="Our expertise" aria-orientation="horizontal">
   {expertise.map((entry,index)=>{const Icon=entry.icon;return <button key={entry.name} ref={node=>{tabs.current[index]=node}} id={`expertise-tab-${index}`} role="tab" aria-selected={active===index} aria-controls={`expertise-panel-${index}`} tabIndex={active===index?0:-1} onClick={event=>choose(index,event.detail===0)} onKeyDown={event=>onKey(event,index)} className="story-bring-tab" data-cursor-label={entry.name}><span className="story-bring-tab__top"><span>0{index+1}</span><Icon size={20} weight="light" aria-hidden="true"/></span><strong>{entry.name}</strong><small>{entry.hint}</small>{active===index&&<motion.span className="story-bring-tab__line" layoutId="story-bring-tab-line" transition={{duration:reduced||instant?0:.35,ease:[.23,1,.32,1]}}/>}</button>})}
  </div>
  <div className="story-bring-workspace">
   <div id={`expertise-panel-${active}`} role="tabpanel" aria-labelledby={`expertise-tab-${active}`} tabIndex={0} className="story-bring-panel">
    <div className="story-bring-copy-slot"><AnimatePresence initial={false} custom={noMotion}><DisciplineCopy key={active} item={item} index={active} instant={noMotion}/></AnimatePresence></div>
    <motion.figure className="story-bring-visual" initial={false} animate={{backgroundColor:studyColors[active]}} transition={{duration:noMotion?0:.65,ease:[.4,0,.2,1]}}><div className="story-bring-visual__caption"><span>Studio study / 0{active+1}</span><span>{item.name}</span></div><div className="story-bring-art-window"><div className="story-bring-art-scroll"><div className="story-bring-art-pointer"><AnimatePresence initial={false} custom={studyMotion}><motion.div key={active} custom={studyMotion} className="story-bring-art-layer" variants={artworkTransition} initial={noMotion?false:'enter'} animate="center" exit="exit" aria-hidden="true"><ExpertiseIllustration index={active} reduced={noMotion}/></motion.div></AnimatePresence></div></div></div><figcaption>{item.hint}<span>One connected approach.</span></figcaption></motion.figure>
   </div>
  </div>
  <p className="story-bring-scroll"><span>0{active+1} / 04</span><span>Scroll to explore · select any discipline</span></p>
 </section>
}
