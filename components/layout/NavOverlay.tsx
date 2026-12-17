'use client'
import { SiteText, SiteElement } from '@/components/studio/SiteContent'


import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useAppStore } from '@/lib/store'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE_DRAWER, EASE_OUT } from '@/lib/motion'
import { MenuTab } from '@/components/layout/MenuTab'
import { cn } from '@/lib/utils'

/**
 * Full-screen navigation — Figma `navbar` (0:32).
 *
 * Column rules at x48, x670.22 and x1011.94 and six rows of full-width rules
 * hold the menu on the left and the visual panel in the middle column.
 *
 * Radix Dialog supplies the focus trap, Escape handling and scroll lock.
 */

/** x48 / x670.22 / x1011.94 as a share of the 1280px frame. */
const COL_GUTTER = '3.75%'
const COL_VISUAL = '52.361%'
const COL_RIGHT = '79.058%'
/** 341.715px of the 1280px frame — the middle column. */
const COL_VISUAL_W = '26.697%'
/** 86.21px inside the 670.22px menu column. */
const MENU_INDENT = 'pl-[12.86%]'
/**
 * Menu scale. Sized for the viewport, never transcribed from Figma. Bound by
 * height as well as width: the six-row band has to clear the header and the
 * footer line, and viewport width alone would overflow it on short screens.
 * Rows run ~1.15x the type size for the line spacing.
 */
const MENU_SIZE = 'text-[clamp(2.75rem,min(7.85vw,10.55svh),8rem)]'
const ROW_HEIGHT = 'h-[clamp(4rem,min(8.6vw,11.6svh),10rem)]'

/**
 * The panel opens as a circle growing out of the tab, so it reads as coming
 * from the control that summoned it. 97.9% ≈ the tab's centre at 1280.
 */
const ORIGIN = '97.9% 50%'

const MENU = [
  { label: 'Home', href: '/' },
  { label: 'Our Story', href: '/our-story' },
  { label: 'Why Us', href: '/why-us' },
  { label: 'Work’s', href: '/work' },
  { label: 'Contact', href: '/contact' },
  { label: 'Pricing', href: '/pricing' },
] as const

const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/neuvohaus/' },
  { label: 'Linked In', href: 'https://www.linkedin.com/company/neuvohaus/' },
] as const

function SocialLinks({ className }: { className?: string }) {
  return (
    <ul
      className={cn(
        'font-grotesk flex flex-nowrap items-center gap-[17px] text-white/[0.84]',
        'text-[clamp(0.875rem,1.72vw,1.375rem)]',
        className
      )}
    >
      {SOCIALS.map((social) => (
        <li key={social.label}>
          <SiteElement cmsInstance={social.label} component={"a"} cmsId="949335e6054b" cmsSource="components/layout/NavOverlay.tsx"
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="block whitespace-nowrap py-[10px] transition-colors duration-200 ease-neuvo hover:text-white"
          >
            <SiteText id="d37696d17e68" value={social.label} source="components/layout/NavOverlay.tsx"/>
          </SiteElement>
        </li>
      ))}
    </ul>
  )
}

export function NavOverlay() {
  const pathname = usePathname()
  const [hovered, setHovered] = useState<string | null>(null)
  const isOpen = useAppStore((state) => state.isMenuOpen)
  const setOpen = useAppStore((state) => state.setMenuOpen)
  const reducedMotion = useReducedMotion()

  const handleOpenChange = (next: boolean) => {
    if (!next) setHovered(null)
    setOpen(next)
  }

  const panel: Variants = reducedMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.2 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : {
        hidden: { clipPath: `circle(0% at ${ORIGIN})` },
        visible: {
          clipPath: `circle(141.5% at ${ORIGIN})`,
          transition: { duration: 0.55, ease: EASE_DRAWER },
        },
        exit: {
          clipPath: `circle(0% at ${ORIGIN})`,
          transition: { duration: 0.32, ease: EASE_DRAWER },
        },
      }

  const item: Variants = reducedMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.2 } } }
    : {
        hidden: { transform: 'translateY(105%)' },
        visible: (i: number) => ({
          transform: 'translateY(0%)',
          transition: { duration: 0.65, delay: 0.18 + i * 0.04, ease: EASE_OUT },
        }),
      }

  const fade: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number = 0) => ({
      opacity: 1,
      transition: { duration: reducedMotion ? 0.2 : 0.45, delay: reducedMotion ? 0 : i },
    }),
  }

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      {/* Closed state: the tab is the trigger. Hidden while the panel is up so
          it doesn't sit behind the close tab. */}
      <Dialog.Trigger asChild>
        <MenuTab
          variant="open"
          className={cn('z-40', isOpen && 'pointer-events-none opacity-0')}
        />
      </Dialog.Trigger>

      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Content asChild aria-label="Site navigation">
              <motion.div
                className="fixed inset-0 z-50 overflow-hidden bg-black"
                variants={panel}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Dialog.Title className="sr-only"><SiteText id="751fcafea062" value={"Site navigation"} source="components/layout/NavOverlay.tsx"/></Dialog.Title>

                {/* Column rules (0:51, 0:35, 0:36) */}
                <span
                  aria-hidden
                  className="absolute bottom-[13.46%] top-[12.26%] z-[15] w-px bg-[var(--neuvo-paper)]/50 max-md:hidden"
                  style={{ left: COL_GUTTER }}
                />
                <span
                  aria-hidden
                  className="absolute bottom-[0.4%] top-[3.5%] z-[15] w-px bg-[var(--neuvo-paper)]/50 max-md:hidden"
                  style={{ left: COL_VISUAL }}
                />
                <span
                  aria-hidden
                  className="absolute bottom-[0.4%] top-[3.5%] z-[15] w-px bg-[var(--neuvo-paper)]/50 max-md:hidden"
                  style={{ left: COL_RIGHT }}
                />

                {/* Top bar (0:52) */}
                <motion.header
                  variants={fade}
                  initial="hidden"
                  animate="visible"
                  custom={0.12}
                  className={cn(
                    'absolute left-[6.25%] right-[2.98%] top-[29px] z-30 flex items-center',
                    'justify-between gap-6 py-[5px] max-md:left-[8%] max-md:right-[6%]'
                  )}
                >
                  <SiteElement component={Link} cmsId="a6039dbbd0fc" cmsSource="components/layout/NavOverlay.tsx" href="/" aria-label="Neuvo — home" onClick={() => setOpen(false)}>
                    <SiteElement component={Image} cmsId="21b89306db21" cmsSource="components/layout/NavOverlay.tsx"
                      src="/images/nav/neuvo-logo-light.svg"
                      alt="Neuvo"
                      width={180}
                      height={53}
                      priority
                      className={cn(
                        'object-contain object-left',
                        'h-[clamp(2.375rem,4.14vw,3.75rem)] w-[clamp(8.1rem,14.1vw,12.78rem)]'
                      )}
                    />
                  </SiteElement>

                  <SocialLinks className="max-md:hidden" />
                </motion.header>

                {/* Menu band */}
                <div className="pointer-events-none absolute inset-0 flex items-center">
                  <div className="pointer-events-auto relative w-full">
                    {/* Seven full-width rules bounding six rows */}
                    {Array.from({ length: 7 }).map((_, i) => (
                      <motion.span
                        key={i}
                        aria-hidden
                        variants={fade}
                        initial="hidden"
                        animate="visible"
                        custom={0.1 + i * 0.025}
                        className={cn(
                          'absolute inset-x-0 z-10 h-px bg-[var(--neuvo-paper)]/50',
                          i === 6 && 'bottom-0'
                        )}
                        style={i === 6 ? undefined : { top: `${(i * 100) / 6}%` }}
                      />
                    ))}

                    {/* Menu column (0:43–0:48) */}
                    <ul className="w-full md:w-[52.361%]">
                      {MENU.map((entry, index) => {
                        // Figma draws "About Us" in the red state; that is the
                        // current-page treatment, which hover also uses.
                        const isCurrent = pathname === entry.href
                        return (
                          <li key={entry.label} className={ROW_HEIGHT}>
                            <SiteElement cmsInstance={entry.label} component={Link} cmsId="dbdd454341e4" cmsSource="components/layout/NavOverlay.tsx"
                              href={entry.href}
                              aria-current={isCurrent ? 'page' : undefined}
                              onClick={() => setOpen(false)}
                              onMouseEnter={() => setHovered(entry.label)}
                              onMouseLeave={() =>
                                setHovered((v) => (v === entry.label ? null : v))
                              }
                              onFocus={() => setHovered(entry.label)}
                              onBlur={() => setHovered((v) => (v === entry.label ? null : v))}
                              className={cn(
                                // items-end seats the baseline on the row's
                                // bottom rule rather than floating mid-row.
                                'font-grotesk flex h-full items-end',
                                MENU_INDENT,
                                MENU_SIZE,
                                'leading-[0.75] max-md:pl-[8%] max-md:pr-[76px]',
                                'transition-colors duration-200 ease-neuvo',
                                isCurrent
                                  ? 'bg-[#302518] text-neuvo-red'
                                  : cn(
                                      'text-white/20',
                                      'hover:bg-[#302518] hover:text-neuvo-red',
                                      'focus-visible:bg-[#302518] focus-visible:text-neuvo-red'
                                    )
                              )}
                            >
                              <span className="block translate-y-[0.16em] overflow-hidden pb-[0.22em]">
                                <motion.span
                                  className="block"
                                  variants={item}
                                  custom={index}
                                  initial="hidden"
                                  animate="visible"
                                >
                                  <SiteText id="543d3c636a72" value={entry.label} source="components/layout/NavOverlay.tsx"/>
                                </motion.span>
                              </span>
                            </SiteElement>
                          </li>
                        )
                      })}
                    </ul>

                    {/* Visual panel (0:50). Opaque from the first frame so the
                        rules never show through it while the panel opens. A
                        hovered menu label surfaces here — the slot a hover
                        video will take later. */}
                    <div
                      aria-hidden
                      className={cn(
                        // Fills the row band exactly, so its top and bottom
                        // edges land on the first and last rules and its sides
                        // on the column rules — Figma's 341.715 x 478.184.
                        // A fixed aspect would outgrow the band on wide
                        // viewports, where the row height is capped.
                        'absolute inset-y-0 z-20 hidden',
                        'overflow-hidden border border-[#777166] bg-black md:block'
                      )}
                      style={{ left: COL_VISUAL, width: COL_VISUAL_W }}
                    >
                      <motion.div
                        variants={fade}
                        initial="hidden"
                        animate="visible"
                        custom={0.2}
                        className="absolute inset-0"
                      >
                        <SiteElement component={Image} cmsId="c1fd922ad924" cmsSource="components/layout/NavOverlay.tsx"
                          src="/images/nav/nav-visual.png"
                          alt=""
                          fill
                          sizes="27vw"
                          className={cn(
                            'object-cover object-center transition-opacity duration-300',
                            'ease-neuvo',
                            hovered ? 'opacity-40' : 'opacity-100'
                          )}
                        />
                      </motion.div>

                      <AnimatePresence mode="wait">
                        {hovered && (
                          <motion.span
                            key={hovered}
                            className={cn(
                              'font-grotesk absolute inset-0 flex items-center justify-center',
                              'px-[8%] text-center leading-[1.05] text-white',
                              'text-[clamp(1.5rem,3.2vw,2.75rem)]'
                            )}
                            initial={
                              reducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, transform: 'translateY(0.4em)' }
                            }
                            animate={{ opacity: 1, transform: 'translateY(0em)' }}
                            exit={
                              reducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, transform: 'translateY(-0.25em)' }
                            }
                            transition={{
                              duration: reducedMotion ? 0.15 : 0.28,
                              ease: EASE_OUT,
                            }}
                          >
                            <SiteText id="536529f74569" value={hovered} source="components/layout/NavOverlay.tsx"/>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Socials sit above the footer line on phones — no room beside
                    the logo there. */}
                <motion.div
                  variants={fade}
                  initial="hidden"
                  animate="visible"
                  custom={0.28}
                  className="absolute bottom-[14%] left-[8%] md:hidden"
                >
                  <SocialLinks className="-ml-[10px] text-[0.9375rem]" />
                </motion.div>

                {/* Footer line (0:49) */}
                <motion.p
                  variants={fade}
                  initial="hidden"
                  animate="visible"
                  custom={0.32}
                  className={cn(
                    'font-grotesk absolute bottom-[6.98%] left-[6.735%] max-md:left-[8%]',
                    'text-[clamp(0.875rem,1.5625vw,1.25rem)] text-white/70'
                  )}
                >
                  <SiteText id="1f83578725c3" value={"Ready to launch an intelligent experience?"} source="components/layout/NavOverlay.tsx"/><SiteText id="6b22d0aee812" value={' '} source="components/layout/NavOverlay.tsx"/>
                  <SiteElement component={"a"} cmsId="556e33f42648" cmsSource="components/layout/NavOverlay.tsx"
                    href="https://neuvo.ranax.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-neuvo-red underline decoration-solid underline-offset-2"
                  >
                    <SiteText id="a5f154631253" value={"Let’s talk"} source="components/layout/NavOverlay.tsx"/></SiteElement>
                </motion.p>

                {/* Open state: the same tab, inverted (0:79 + 0:80) */}
                <Dialog.Close asChild>
                  <MenuTab variant="close" className="z-50" />
                </Dialog.Close>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}

export default NavOverlay
