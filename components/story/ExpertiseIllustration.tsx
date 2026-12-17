'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { motion } from 'motion/react'

/** Four studio studies: direction, expression, systems and collaboration. */
export function ExpertiseIllustration({index,reduced}:{index:number;reduced:boolean}) {
 const draw={initial:reduced?false:{pathLength:0},whileInView:{pathLength:1},viewport:{once:true,amount:.15},transition:{duration:reduced?0:.75,ease:'easeInOut' as const}}
 return <svg viewBox="0 0 440 350" className="story-bring-art" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
  {index===0 && <>
   <path d="M220 30V320M60 175H380" opacity=".2"/>
   <circle cx="220" cy="175" r="126" opacity=".25"/><circle cx="220" cy="175" r="104" strokeDasharray="2 8" opacity=".4"/>
   <motion.path d="M220 49 A126 126 0 0 1 346 175" strokeWidth="3" {...draw}/>
   <motion.g initial={reduced?false:{rotate:-35}} whileInView={{rotate:0}} viewport={{once:true,amount:.15}} transition={{duration:reduced?0:.8,ease:[.23,1,.32,1]}} style={{transformOrigin:'220px 175px'}}>
    <path d="M288 88L241 191L152 262L199 159Z" fill="currentColor" fillOpacity=".1"/>
    <path d="M288 88L199 159L220 175Z" fill="currentColor"/>
    <path d="M152 262L241 191L220 175Z" fill="currentColor" fillOpacity=".4"/>
   </motion.g>
   <circle cx="220" cy="175" r="6" fill="currentColor"/>
   <g fill="currentColor" stroke="none" fontSize="10" letterSpacing="1"><text x="220" y="18" textAnchor="middle"><SiteText svg id="b384312d88d9" value={"DIRECTION"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="220" y="342" textAnchor="middle"><SiteText svg id="6138afc7123a" value={"A CLEAR POINT OF VIEW"} source="components/story/ExpertiseIllustration.tsx"/></text></g>
  </>}
  {index===1 && <>
   <path d="M52 74H388M52 250H388M82 48V274M358 48V274" opacity=".24"/>
   <text x="220" y="241" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="inherit" fontSize="210" letterSpacing="-15"><SiteText svg id="05717f220f01" value={"Aa"} source="components/story/ExpertiseIllustration.tsx"/></text>
   <motion.path d="M52 250H388" strokeWidth="2" {...draw}/>
   <rect x="82" y="292" width="84" height="27" fill="#B49A72" stroke="none"/><rect x="178" y="292" width="84" height="27" fill="#777166" stroke="none"/><rect x="274" y="292" width="84" height="27" fill="#d7c7aa" stroke="none"/>
   <g fill="currentColor" stroke="none" fontSize="10" letterSpacing="1"><text x="52" y="28"><SiteText svg id="137ecced8b3c" value={"FORM / TYPE / COLOUR"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="388" y="342" textAnchor="end"><SiteText svg id="351c09392c7f" value={"ONE VISUAL LANGUAGE"} source="components/story/ExpertiseIllustration.tsx"/></text></g>
  </>}
  {index===2 && <>
   <g opacity=".18">{[70,130,190,250,310,370].map(x=><path key={x} d={`M${x} 45V305`}/>)}{[55,115,175,235,295].map(y=><path key={y} d={`M60 ${y}H380`}/>)}</g>
   <motion.path d="M90 85H170V130M350 85H270V130M90 265H170V220M350 265H270V220" strokeWidth="2" {...draw}/>
   <rect x="147" y="128" width="146" height="94" rx="10" fill="#F3EFE6" strokeWidth="1.5"/>
   <path d="M200 153L180 175L200 197M240 153L260 175L240 197M228 150L211 200" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
   {[[90,85],[350,85],[90,265],[350,265]].map(([x,y])=><circle key={`${x}-${y}`} cx={x} cy={y} r="7" fill="currentColor" stroke="none"/>)}
   <g fill="currentColor" stroke="none" fontSize="10" letterSpacing="1"><text x="60" y="28"><SiteText svg id="0074f0082bd5" value={"THINK / BUILD / CONNECT"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="380" y="342" textAnchor="end"><SiteText svg id="59ed3beadf13" value={"MADE TO WORK TOGETHER"} source="components/story/ExpertiseIllustration.tsx"/></text></g>
  </>}
  {index===3 && <>
   <circle cx="163" cy="167" r="100" fill="currentColor" fillOpacity=".04" strokeOpacity=".35"/>
   <circle cx="277" cy="167" r="100" fill="currentColor" fillOpacity=".04" strokeOpacity=".35"/>
   <motion.path d="M220 85 A100 100 0 0 1 220 249 A100 100 0 0 1 220 85Z" fill="currentColor" fillOpacity=".09" strokeWidth="2" {...draw}/>
   <path d="M118 167H322" strokeDasharray="3 6" opacity=".5"/>
   <circle cx="163" cy="167" r="5" fill="currentColor"/><circle cx="277" cy="167" r="5" fill="currentColor"/>
   <g fill="currentColor" stroke="none" textAnchor="middle" fontSize="11"><text x="130" y="298"><SiteText svg id="ad79de3f4046" value={"Your perspective"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="310" y="298"><SiteText svg id="928e05728ac3" value={"Our perspective"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="220" y="28" letterSpacing="1"><SiteText svg id="c25d7479efa9" value={"A SHARED UNDERSTANDING"} source="components/story/ExpertiseIllustration.tsx"/></text><text x="220" y="342" letterSpacing="1"><SiteText svg id="1788d1be4135" value={"ONE TEAM"} source="components/story/ExpertiseIllustration.tsx"/></text></g>
  </>}
 </svg>
}
