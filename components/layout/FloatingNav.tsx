"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import PillNav from './PillNav'
import './floating-nav.css'

const items = [
  { label: 'Home', href: '/' },
  { label: 'Our Story', href: '/our-story' },
  { label: 'Why Us', href: '/why-us' },
  { label: 'Work', href: '/work' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Contact', href: '/contact' },
]

export function FloatingNav() {
  const pathname = usePathname()
  const activeHref = items.find(item => item.href === pathname || (item.href !== '/' && pathname.startsWith(item.href + '/')))?.href
  return (
    <div className="floating-nav">
      <PillNav logo="/images/nav/neuvo-logo-light.svg" logoAlt="Neuvo Haus home" logoHref="/"
        items={items} activeHref={activeHref ?? pathname} linkComponent={Link}
        theme="dark" layout="split" size="lg" surface="glass"
        itemStyle="plain" hoverEffect="fill" indicator="pill"
        barColor="rgba(20,21,25,0.96)" textColor="#ffffff"
        highlightColor="#e60000" highlightTextColor="#ffffff"
        bounce={0.3} stretch={0.45} className="floating-nav__pill" />
    </div>
  )
}
