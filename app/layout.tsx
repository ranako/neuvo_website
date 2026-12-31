import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import './studio-revision.css'
import './brand-palette.css'

const interTight = localFont({
  src: [
    { path: './fonts/inter-tight-normal.woff2', weight: '400 800', style: 'normal' },
    { path: './fonts/inter-tight-italic.woff2', weight: '400 800', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-hero-v2',
})

// Figma type family for the Neuvo wordmark / loading page (node 0:410).
const kodchasan = localFont({
  src: [
    { path: './fonts/kodchasan-regular.woff2', weight: '400' },
    { path: './fonts/kodchasan-semibold.woff2', weight: '600' },
    { path: './fonts/kodchasan-bold.woff2', weight: '700' },
  ],
  display: 'swap',
  variable: '--font-display',
})

// Stand-in for Forma DJR Banner / Forma DJR Text (commercial, not yet licensed).
// Swap the loader here and everything using `font-grotesk` follows.
const archivo = localFont({
  src: [
    { path: './fonts/archivo-normal.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/archivo-italic.woff2', weight: '400 700', style: 'italic' },
  ],
  display: 'swap',
  variable: '--font-grotesk',
})

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2D5AA' },
    { media: '(prefers-color-scheme: dark)', color: '#414D32' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

import { WebsiteShell } from '@/components/studio/WebsiteShell'
import { TabPresence } from '@/components/layout/TabPresence'
import { SiteContentProvider } from '@/components/studio/SiteContent'
import { readPublicDocument } from '@/lib/studio/store'
import { SiteStructuredData } from '@/components/seo/StructuredData'
import { OptionalAnalytics } from '@/components/seo/OptionalAnalytics'
import { siteOrigin,studioDescription } from '@/lib/seo-config'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{
 const {document}=await readPublicDocument(),name=document.brand.name
 return {metadataBase:new URL(siteOrigin),title:{default:name,template:`%s | ${name}`},
  description:document.brand.description||studioDescription,applicationName:name,creator:name,authors:[{name}],
  robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-video-preview':-1,'max-image-preview':'large','max-snippet':-1}},
  icons:{icon:[{url:document.brand.favicon||'/icons/neuvo.svg',type:document.brand.favicon?undefined:'image/svg+xml'}],apple:'/icons/neuvo-apple.png'},
  manifest:'/manifest.webmanifest',
  verification:{google:process.env.GOOGLE_SITE_VERIFICATION||undefined,...(process.env.BING_SITE_VERIFICATION?{other:{'msvalidate.01':process.env.BING_SITE_VERIFICATION}}:{})}}
}

export default async function RootLayout({children}:{children:React.ReactNode}){
 const {document}=await readPublicDocument()
 // suppressHydrationWarning: the intro script below marks <html> before React hydrates.
 return <html lang="en" className={`${kodchasan.variable} ${archivo.variable} ${interTight.variable}`} suppressHydrationWarning>
 <head><SiteStructuredData document={document}/><OptionalAnalytics/>
 {/* First visit in a session: paint the loader's ink ground before anything else, so the page never flashes before the intro. LoadingScreen removes it once the loader is on screen. Mirrors LoadingScreen's own skip rules. */}
 <script dangerouslySetInnerHTML={{__html:"(function(){var seen=false;try{seen=sessionStorage.getItem('neuvo:intro-seen')==='true'}catch(e){}var preview=window.parent!==window&&/[?&]studio-preview/.test(location.search);var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);if(!seen&&!preview&&!reduced&&location.pathname.indexOf('/admin')!==0)document.documentElement.setAttribute('data-intro','pending')})()"}}/>
 <script dangerouslySetInnerHTML={{__html:"if(!location.hash&&performance.getEntriesByType('navigation')[0]?.type==='reload'){history.scrollRestoration='manual';window.scrollTo(0,0);}"}}/></head>
 <body className="antialiased neuvo-studio" suppressHydrationWarning><TabPresence customIcon={!!document.brand.favicon}/><SiteContentProvider initial={document}><WebsiteShell>{children}</WebsiteShell></SiteContentProvider></body></html>
}
