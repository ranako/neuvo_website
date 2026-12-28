'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { SmoothScrollProvider } from '@/components/providers/SmoothScroll'
import { LoadingScreen } from '@/components/loading/LoadingScreen'
import { Footer } from '@/components/layout/Footer'
import { HeaderContact } from '@/components/layout/HeaderContact'
import { FooterAwareHeader } from '@/components/layout/FooterAwareHeader'
import { FloatingNav } from '@/components/layout/FloatingNav'
import { PageTransitions } from '@/components/layout/PageTransitions'
export function WebsiteShell({children}:{children:ReactNode}){
 const pathname=usePathname()
 if(pathname.startsWith('/admin'))return <div role="main">{children}</div>
 const isProjectPage=/^\/work\/(?!category(?:\/|$))[^/]+\/?$/.test(pathname)
 return <><LoadingScreen/><SmoothScrollProvider><PageTransitions/><main>{children}</main>{!isProjectPage&&<div className="footer-reveal"><div aria-hidden className="footer-reveal-track"/><Footer/></div>}<FooterAwareHeader><HeaderContact/><FloatingNav/></FooterAwareHeader></SmoothScrollProvider></>
}
