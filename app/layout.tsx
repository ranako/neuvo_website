import type { Metadata, Viewport } from 'next'
import { Archivo, Kodchasan, Inter_Tight } from 'next/font/google'
import './globals.css'
import './studio-revision.css'
import './brand-palette.css'

const interTight = Inter_Tight({ subsets:['latin'], weight:['400','500','600','700','800'], style:['normal','italic'], display:'swap', variable:'--font-hero-v2' })

// Figma type family for the Neuvo wordmark / loading page (node 0:410).
const kodchasan = Kodchasan({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
  variable: '--font-display',
})

// Stand-in for Forma DJR Banner / Forma DJR Text (commercial, not yet licensed).
// Swap the loader here and everything using `font-grotesk` follows.
const archivo = Archivo({
  subsets: ['latin'],
  // Italic is loaded for one thing: the Client Reviews heading sets
  // "Straight Up" in bold italic (Figma `0:135`), and a synthesised oblique
  // looks wrong at 78px.
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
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
 return <html lang="en" className={`${kodchasan.variable} ${archivo.variable} ${interTight.variable}`}>
 <head><SiteStructuredData document={document}/><OptionalAnalytics/><script dangerouslySetInnerHTML={{__html:"if(performance.getEntriesByType('navigation')[0]?.type==='reload'){history.scrollRestoration='manual';if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);window.scrollTo(0,0);}"}}/></head>
 <body className="antialiased neuvo-studio" suppressHydrationWarning><TabPresence customIcon={!!document.brand.favicon}/><SiteContentProvider initial={document}><WebsiteShell>{children}</WebsiteShell></SiteContentProvider></body></html>
}
