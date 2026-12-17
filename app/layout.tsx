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

const baseMetadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://neuvo.com'),
  title: {
    default: 'Neuvo',
    template: '%s | Neuvo',
  },
  description: 'Neuvo - Premium digital experience',
  keywords: ['Neuvo', 'digital', 'experience', 'premium'],
  authors: [{ name: 'Neuvo' }],
  creator: 'Neuvo',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://neuvo.com',
    siteName: 'Neuvo',
    title: 'Neuvo',
    description: 'Neuvo - Premium digital experience',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Neuvo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Neuvo',
    description: 'Neuvo - Premium digital experience',
    images: ['/images/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/icons/favicon.ico',
    shortcut: '/icons/favicon-16x16.png',
    apple: '/icons/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFF9F7' },
    { media: '(prefers-color-scheme: dark)', color: '#191416' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

import { WebsiteShell } from '@/components/studio/WebsiteShell'
import { SiteContentProvider } from '@/components/studio/SiteContent'
import { readPublicDocument } from '@/lib/studio/store'
export const dynamic='force-dynamic'
export async function generateMetadata():Promise<Metadata>{
 const {document}=await readPublicDocument();const name=document.brand.name==='Neuvo Haus'?'Neuvo':document.brand.name
 return {...baseMetadata,title:{default:name,template:`%s | ${name}`},description:document.brand.description||baseMetadata.description,applicationName:name,creator:name,authors:[{name}],openGraph:{...baseMetadata.openGraph,siteName:name,title:name,description:document.brand.description||'Neuvo - Premium digital experience'},twitter:{...baseMetadata.twitter,title:name,description:document.brand.description||'Neuvo - Premium digital experience'}}
}

export default async function RootLayout({children}:{children:React.ReactNode}){
 const {document}=await readPublicDocument()
 return <html lang="en" className={`${kodchasan.variable} ${archivo.variable} ${interTight.variable}`}>
 <head><script dangerouslySetInnerHTML={{__html:"if(performance.getEntriesByType('navigation')[0]?.type==='reload'){history.scrollRestoration='manual';if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);window.scrollTo(0,0);}"}}/></head>
 <body className="antialiased neuvo-studio" suppressHydrationWarning><SiteContentProvider initial={document}><WebsiteShell>{children}</WebsiteShell></SiteContentProvider></body></html>
}
