'use client'

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { ExpertiseIllustration } from './ExpertiseIllustration'
import './story-bring.css'

const source = 'components/story/StoryExpertise.tsx'
const expertise = [
 {name:'Strategy',hint:'Find the direction.',title:'A direction worth following.',description:'Before anything takes shape, we get clear on what matters: your audience, your ambition, and the idea that connects them.',items:['Brand Strategy','Brand Positioning','Creative Strategy','Audience & Market Research','Digital Strategy'],href:'/services/branding',cta:'Explore branding'},
 {name:'Design',hint:'Give the idea its character.',title:'An idea you can recognise.',description:'We turn a clear point of view into identities and experiences with a character of their own. Every detail carries the same idea.',items:['Brand Identity','Digital Experience Design','Art Direction','Logo Design','Graphic & Motion Design'],href:'/services/graphic-motion-design',cta:'Explore creative work'},
 {name:'Technology',hint:'Make it work beautifully.',title:'Good thinking, made useful.',description:'Design comes to life through considered technology. We build experiences that feel natural to use and are ready for what comes next.',items:['Web Development','Digital Product Design','Design Systems','Interactive Experiences','Creative Technology'],href:'/services/web-design-development',cta:'Explore development'},
 {name:'Partnership',hint:'Keep the conversation open.',title:'Your perspective belongs here.',description:'The best work comes from a shared understanding. We keep you close to the process, from the first conversation to the final handover.',items:['Discovery','Consultation','Collaboration','Partnership','Growth'],href:'/contact',cta:'Start a conversation'},
]

type StudyMotion = { direction: number; instant: boolean }
const artworkTransition = {
  enter: ({direction}: StudyMotion) => ({opacity: 0, y: direction * 32, scale: .965}),
  center: ({instant}: StudyMotion) => ({opacity: 1, y: 0, scale: 1, transition: {duration: instant ? 0 : .58, ease: [.23,1,.32,1]}}),
  exit: ({direction, instant}: StudyMotion) => ({opacity: 0, y: instant ? 0 : direction * -20, transition: {duration: instant ? 0 : .22, ease: [.4,0,.2,1]}}),
}

function DisciplineCopy({item, present}: {item: typeof expertise[number]; present: boolean}) {
  return <div className="story-bring-copy" aria-hidden={!present}>
    <h3><SiteText id="c1f486e849bd" value={item.title} source={source}/></h3>
    <p className="story-bring-description"><SiteText id="e54228e6d48b" value={item.description} source={source}/></p>
    <ul>
      {item.items.map(value => <li key={value}><SiteText id="6eb251e77642" value={value} source={source}/></li>)}
    </ul>
    <SiteElement component={Link} cmsId="1d225559fcc4" cmsSource={source} className="story-text-link" href={item.href} tabIndex={present ? undefined : -1}>
      <SiteText id="07ae743e4387" value={item.cta} source={source}/><ArrowUpRight size={20} aria-hidden="true"/>
    </SiteElement>
  </div>
}

export function StoryExpertise() {
  const [active, setActive] = useState(0)
  const [instant, setInstant] = useState(false)
  const [direction, setDirection] = useState(1)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const root = useRef<HTMLElement>(null)
  const sequence = useRef<ScrollTrigger | null>(null)
  const current = useRef(0)
  const reduced = useReducedMotion()
  const noMotion = !!reduced || instant
  const item = expertise[active]
  const select = useCallback((index: number, keyboard = false) => {
    if (index === current.current) return
    setDirection(index > current.current ? 1 : -1)
    current.current = index
    setInstant(keyboard)
    setActive(index)
  }, [])

  // Sticky paper stays in normal document flow. Scrolling never captures the wheel
  // or locks the rest of the site, even when leaving midway through a transition.
  useLayoutEffect(() => {
    const section = root.current
    if (!section || reduced) return
    const media = gsap.matchMedia()
    media.add('(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)', () => {
      const sheet = section.querySelector<HTMLElement>('.story-bring-sheet')!
      const sync = (self: ScrollTrigger) => select(Math.round(self.progress * (expertise.length - 1)))
      const disable = () => {
        sequence.current?.kill()
        delete section.dataset.sequence
        sequence.current = null
      }
      const measure = () => {
        // Long text edits or browser zoom may exceed the available space. In that
        // case, keep normal scrolling and manual selection like the mobile view.
        const fits = sheet.offsetHeight <= window.innerHeight + 1
        if (fits === !!sequence.current) return
        if (!fits) return disable()
        section.dataset.sequence = ''
        sequence.current = ScrollTrigger.create({
          trigger: section, start: 'top top', end: 'bottom bottom',
          onUpdate: sync, onRefresh: sync,
        })
      }
      measure()
      const resize = new ResizeObserver(measure)
      resize.observe(sheet)
      return () => {
        resize.disconnect()
        disable()
      }
    })
    return () => media.revert()
  }, [reduced, select])

  function choose(index: number, keyboard: boolean) {
    select(index, keyboard)
    const track = sequence.current
    if (!track) return
    const top = track.start + (track.end - track.start) * index / (expertise.length - 1)
    window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target', {detail: top}))
    window.scrollTo({top, behavior: 'instant'})
  }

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
  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % expertise.length
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + expertise.length - 1) % expertise.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = expertise.length - 1
    else return
    event.preventDefault()
    choose(next, true)
    tabs.current[next]?.focus({preventScroll: !!sequence.current})
  }

  return <section id="story-bring" ref={root} className="story-expertise story-bring" aria-labelledby="story-expertise-title" data-active={active}>
    <div className="story-bring-sheet">
      <div className="story-bring-index">
        <div className="story-bring-heading">
          <h2 id="story-expertise-title">
            <SiteText id="97634c6e1ad3" value="The right minds." source={source}/>{' '}
            <em><SiteText id="431028b8bb60" value="Around one idea." source={source}/></em>
          </h2>
          <p><SiteText id="b9869504399f" value="Strategy, creative and technology in conversation." source={source}/>{' '}
            <SiteText id="46c85e9d3ab7" value="A connected approach from the start." source={source}/></p>
        </div>
        <div className="story-bring-contents">
          <div className="story-bring-label">
            <span><SiteText id="2e741e8c5443" value="What we bring" source={source}/></span>
            <span aria-hidden="true">{String(active+1).padStart(2,'0')} / {String(expertise.length).padStart(2,'0')}</span>
          </div>
          <div className="story-bring-tabs" role="tablist" aria-label="What we bring" aria-orientation="vertical">
            {expertise.map((entry, index) =>
              <button key={entry.name} ref={node=>{tabs.current[index]=node}} id={`expertise-tab-${index}`} type="button"
                role="tab" aria-selected={active === index} aria-controls="expertise-panel" tabIndex={active === index ? 0 : -1}
                onClick={event => choose(index, event.detail === 0)} onKeyDown={event => onKey(event,index)}
                className="story-bring-tab" data-cursor-label={entry.hint}>
                <span><SiteText id="77f81313427f" value={entry.name} source={source}/></span>
                <ArrowRight weight="light" aria-hidden="true"/>
              </button>
            )}
          </div>
        </div>
      </div>
      <div id="expertise-panel" role="tabpanel" aria-labelledby={`expertise-tab-${active}`} tabIndex={0} className="story-bring-panel">
        <figure className="story-bring-visual">
          <div className="story-bring-art-scroll">
            <div className="story-bring-art-pointer">
              <AnimatePresence initial={false} custom={{direction, instant: noMotion}}>
                <motion.div key={active} custom={{direction, instant: noMotion}} className="story-bring-art-layer"
                  variants={artworkTransition} initial={noMotion ? false : 'enter'} animate="center" exit="exit" aria-hidden="true">
                  <ExpertiseIllustration index={active} reduced={noMotion}/>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <figcaption><SiteText id="faf6753914bd" value={item.hint} source={source}/></figcaption>
        </figure>
        <div className="story-bring-copy-slot" data-instant={instant}>
          {expertise.map((entry, index) =>
            <DisciplineCopy key={entry.name} item={entry} present={index === active}/>
          )}
        </div>
      </div>
    </div>
  </section>
}
