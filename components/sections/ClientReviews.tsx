'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap } from '@/lib/gsap'
import { EditorialReviewCursor } from '@/components/cursor/EditorialReviewCursor'
import { REVIEWS } from '@/lib/reviews'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import './client-reviews-editorial.css'

// Unapproved endorsements stay out of the public design. Clearly labelled
// sample copy lets the layout be reviewed until approved reviews are supplied.
const approved = REVIEWS.filter(review => review.approved)
const samples = REVIEWS.filter(review => review.quote.startsWith('Placeholder review.')).slice(0, 3)
const entries = approved.length ? approved : samples

export function ClientReviews() {
 const section = useRef<HTMLElement>(null)
 const [direction,setDirection] = useState(1)
 const [index, setIndex] = useState(0)
 const [instant, setInstant] = useState(false)
 const reduced = useReducedMotion()
 useLayoutEffect(()=>{
  if(!section.current || reduced)return
  const media=gsap.matchMedia()
  media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)',()=>{
   const scroll={trigger:section.current,start:'top bottom',end:'bottom top',scrub:.8}
   gsap.fromTo('.reviews-editorial__mark',{y:35,rotate:-5},{y:-45,rotate:5,ease:'none',scrollTrigger:scroll})
   gsap.fromTo('.reviews-editorial__watermark',{xPercent:-8},{xPercent:8,ease:'none',scrollTrigger:scroll})
   gsap.fromTo('.reviews-editorial__index',{y:24},{y:-24,ease:'none',scrollTrigger:scroll})
   gsap.from('.reviews-editorial__header h2',{y:24,opacity:0,duration:.6,ease:'power3.out',scrollTrigger:{trigger:section.current,start:'top 82%',once:true}})
  },section)
  return ()=>media.revert()
 },[reduced])
 const review = entries[index]
 const preview = !approved.length
 const change = (step: number, keyboard: boolean) => {
  setDirection(step>0?1:-1)
  setInstant(keyboard)
  setIndex(current => (current + step + entries.length) % entries.length)
 }
 return <section ref={section} id="client-reviews" className="reviews-editorial" data-cursor-owner="editorial" aria-labelledby="reviews-heading">
  <EditorialReviewCursor section={section} />
  <span className="reviews-editorial__watermark" aria-hidden="true">Together.</span>
  <header className="reviews-editorial__header"><span className="reviews-editorial__eyebrow">03 / In good company</span><h2 id="reviews-heading">Good words.<br/><em>Better together.</em></h2><p>{preview ? 'DESIGN PREVIEW / SAMPLE TESTIMONIALS' : 'CLIENT PERSPECTIVES'}</p></header>
  <div className="reviews-editorial__stage">
   <aside className="reviews-editorial__aside"><div className="reviews-editorial__index"><span>{String(index+1).padStart(2,'0')}</span><small>/ {String(entries.length).padStart(2,'0')}</small></div><span className="reviews-editorial__mark" aria-hidden="true">“</span><p>A shared<br/>point of view.</p></aside>
   <div className="reviews-editorial__stack">
   <div className="reviews-editorial__body" aria-live="polite" aria-atomic="true">
    <AnimatePresence mode="wait" initial={false}><motion.figure key={review.id} initial={{opacity:0,transform:reduced||instant?'none':`translateX(${direction*22}px) scale(.98)`}} animate={{opacity:1,transform:'translateX(0) scale(1)'}} exit={{opacity:0,transform:reduced||instant?'none':`translateX(${-direction*14}px) scale(.99)`}} transition={{duration:reduced||instant?0:.18,ease:[.23,1,.32,1]}}>
     <blockquote>{review.quote.replace('Placeholder review. ', '').split(' ').map((word,i)=><motion.span key={`${review.id}-${i}`} initial={{opacity:reduced||instant?1:0,transform:reduced||instant?'none':'translateY(12px)'}} animate={{opacity:1,transform:'translateY(0)'}} transition={{duration:reduced||instant?0:.32,delay:reduced||instant?0:Math.min(i*.012,.22),ease:[.23,1,.32,1]}}>{word}{' '}</motion.span>)}</blockquote>
     <figcaption><span className="reviews-editorial__avatar" aria-hidden="true">{preview?'N':review.name.charAt(0)}</span><div><strong>{preview?'Client story coming soon':review.name}</strong><p>{preview?'Sample copy · awaiting an approved testimonial':`${review.designation}, ${review.company}`}</p></div></figcaption>
    </motion.figure></AnimatePresence>
   </div>
   </div>
  </div>
  <footer className="reviews-editorial__footer">
   <div className="reviews-editorial__pagination" aria-label="Choose a testimonial">{entries.map((entry,i)=><button key={entry.id} aria-label={`Show testimonial ${i+1}`} aria-current={i===index?'true':undefined} onClick={event=>{setInstant(event.detail===0);setIndex(i)}}><span>{String(i+1).padStart(2,'0')}</span><span className="reviews-editorial__line"/></button>)}</div>
   <div className="reviews-editorial__arrows"><button className="review-arrow" aria-label="Previous review" onClick={event=>change(-1,event.detail===0)}><ArrowLeft size={21}/></button><button className="review-arrow" aria-label="Next review" onClick={event=>change(1,event.detail===0)}><ArrowRight size={21}/></button></div>
  </footer>
 </section>
}
export default ClientReviews
