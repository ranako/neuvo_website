'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import Link from 'next/link'
import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)
  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <nav className="container flex items-center justify-between h-16">
        {/* Logo */}
        <SiteElement component={Link} cmsId="e5f1e77493ec" cmsSource="components/layout/Header.tsx" href="/" className="text-xl font-bold tracking-tight">
          <SiteText id="a5eb232f11d0" value={"Neuvo"} source="components/layout/Header.tsx"/></SiteElement>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink href="/"><SiteText id="ae08e0d676c9" value={"Home"} source="components/layout/Header.tsx"/></NavLink>
          <NavLink href="/our-story"><SiteText id="7b1323a3365c" value={"Our Story"} source="components/layout/Header.tsx"/></NavLink>
          <NavLink href="/work"><SiteText id="6677229e7216" value={"Work"} source="components/layout/Header.tsx"/></NavLink>
          <NavLink href="/contact"><SiteText id="a5f4a2ba3f6d" value={"Contact"} source="components/layout/Header.tsx"/></NavLink>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          className="md:hidden p-2"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          <MenuIcon isOpen={isMenuOpen} />
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-background border-b border-border"
          >
            <div className="container py-4 flex flex-col gap-4">
              <MobileNavLink href="/" onClick={closeMenu}>
                <SiteText id="03d4c628dadf" value={"Home"} source="components/layout/Header.tsx"/></MobileNavLink>
              <MobileNavLink href="/our-story" onClick={closeMenu}>
                <SiteText id="4cc03f6a1c77" value={"Our Story"} source="components/layout/Header.tsx"/></MobileNavLink>
              <MobileNavLink href="/work" onClick={closeMenu}>
                <SiteText id="739d827067f9" value={"Work"} source="components/layout/Header.tsx"/></MobileNavLink>
              <MobileNavLink href="/contact" onClick={closeMenu}>
                <SiteText id="16d201adc9d2" value={"Contact"} source="components/layout/Header.tsx"/></MobileNavLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <SiteElement component={Link} cmsId="ef52eca850eb" cmsSource="components/layout/Header.tsx"
      href={href}
      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      {children}
    </SiteElement>
  )
}

function MobileNavLink({
  href,
  onClick,
  children,
}: {
  href: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <SiteElement component={Link} cmsId="cbee6dfa3240" cmsSource="components/layout/Header.tsx"
      href={href}
      onClick={onClick}
      className="text-lg font-medium py-2 border-b border-border"
    >
      {children}
    </SiteElement>
  )
}

function MenuIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {isOpen ? (
        <>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </>
      ) : (
        <>
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </>
      )}
    </svg>
  )
}

export default Header
