import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * The label roll shared by every button in Recent Events.
 *
 * Renders its children twice: the copy in flow slides up and out on hover
 * while the copy below rises into its place. The motion, the clipping and the
 * timing are all in `.ev-roll*` in globals.css — this exists only so the two
 * copies can never drift apart, which is exactly what would happen if each
 * button duplicated its own contents by hand.
 *
 * The second copy is `aria-hidden`. It has to be a real element rather than a
 * `content: attr()` pseudo, because generated content is exposed to some
 * screen readers and would have doubled every button's accessible name.
 */
export function RollLabel({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span className={cn('ev-roll', className)}>
      <span className="ev-roll-face">{children}</span>
      <span aria-hidden className="ev-roll-face ev-roll-face--in">
        {children}
      </span>
    </span>
  )
}

export default RollLabel
