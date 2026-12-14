'use client'
import { SiteElement } from '@/components/studio/SiteContent'


import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * The right-edge tab. Figma draws it twice with the same 83.383x259 body and
 * 66.182px radius — `Rectangle 40` (0:380, black, hero) and `Rectangle 277`
 * (0:79, white, navbar) — hung off the right edge so only part of it shows.
 *
 * The two differ in how far they protrude: the hero tab starts at x1234
 * (46px on screen), the navbar tab at x1227 (53px). Each glyph is centred in
 * its own visible strip.
 */
export function MenuTab({
  variant,
  className,
  ...props
}: { variant: 'open' | 'close' } & React.ComponentPropsWithoutRef<'button'>) {
  const isClose = variant === 'close'

  return (
    <button
      type="button"
      aria-label={isClose ? 'Close menu' : 'Open menu'}
      className={cn(
        'group fixed top-1/2 -translate-y-1/2',
        'h-[259px] w-[83.383px] rounded-[66.182px]',
        'max-md:h-[200px] max-md:w-[64px]',
        'transition-colors duration-300 ease-neuvo',
        isClose
          ? 'bg-[var(--neuvo-paper)] right-[-30.383px] max-md:right-[-24px]'
          : 'bg-black right-[-37.383px] max-md:right-[-28px]',
        className
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-1/2 flex flex-col items-start gap-[2px]',
          'transition-transform duration-300 ease-neuvo',
          '[@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-[3px]',
          // Centred in the 53px / 46px visible strip (40px / 36px on phones).
          isClose ? 'left-[17px] max-md:left-[10px]' : 'left-[12px] max-md:left-[7px]'
        )}
        style={{ transform: 'translateY(-50%)' }}
      >
        {isClose ? (
          // Figma `close 2` (0:80) — 19x19, exported at 512px so it stays crisp.
          <SiteElement component={Image} cmsId="93aa7779ca31" cmsSource="components/layout/MenuTab.tsx" src="/icons/close.png" alt="" width={19} height={19} className="size-[19px]" />
        ) : (
          <>
            <span className="block h-[2px] w-[22px] rounded-full bg-[var(--neuvo-paper)]" />
            <span className="block h-[2px] w-[22px] rounded-full bg-[var(--neuvo-paper)]" />
            <span className="block h-[2px] w-[22px] rounded-full bg-[var(--neuvo-paper)]" />
          </>
        )}
      </span>
    </button>
  )
}

export default MenuTab
