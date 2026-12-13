'use client'
import { useSiteAsset } from '@/components/studio/SiteContent'


import { useId } from 'react'
import { founderLettering } from './founder-handwriting-data'
import { founderPenStrokes } from './founder-pen-strokes'

/** Solid brush lettering revealed by animated centerline ink masks. */
export function FounderHandwriting({kind}:{kind:keyof typeof founderLettering}) {
 const id=`founder-ink-${useId().replace(/:/g,'')}`
 const lettering=founderLettering[kind]
 const replacement=useSiteAsset(`founder-lettering-${kind}`,`Story / Brush lettering / ${kind}`)
 if(replacement)return <span className="founder-handwriting">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={replacement} alt={lettering.text} style={{width:'100%',height:'auto',display:'block'}}/></span>
 return <span className="founder-handwriting">
  <span className="sr-only">{lettering.text}</span>
  <svg viewBox={lettering.viewBox} data-handwriting="" aria-hidden="true" focusable="false">
   <defs>
    {lettering.paths.map((d,index)=><mask key={index} id={`${id}-${index}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="2000" height="400">
     {founderPenStrokes[kind][index].map((stroke,strokeIndex)=><path
      key={strokeIndex} d={stroke.d} pathLength="1" data-ink-stroke="" data-ink-length={stroke.length}
      fill="none" stroke="white" strokeWidth={stroke.width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1"
     />)}
   </mask>)}</defs>
   <g fill="currentColor" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">{lettering.paths.map((d,index)=><path d={d} key={index} mask={`url(#${id}-${index})`}/>)}</g>
  </svg>
 </span>
}
