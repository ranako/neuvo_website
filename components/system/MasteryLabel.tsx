'use client'
import { SiteText } from '@/components/studio/SiteContent'


import { MASTERY, TIMING } from '@/lib/system'

/**
 * "Mastery Area" at the crown of the field.
 *
 * It is the resting half of a hand-off: the Venn's own copy of this label sits
 * in the overlap, and as the circles pull apart this one fades up at the top of
 * the graph — which is where the reference parks it once the system has formed.
 *
 * This position previously held a "Design systems" split pill. That has been
 * removed: design systems is not one of the six approved core service groups,
 * and the reference uses this slot for the Mastery label rather than a service.
 *
 * `aria-hidden`, because the Brand and Product groupings are already carried
 * semantically by the labelled lists in `SystemGraph`, and "Mastery Area" is a
 * caption for the composition rather than content of its own.
 */
export function MasteryLabel() {
  return (
    <p
      data-anim
      aria-hidden
      className="system-mastery font-grotesk font-medium"
      style={
        {
          '--mx': `${MASTERY.x}%`,
          '--my': `${MASTERY.y}%`,
          transitionDuration: `${TIMING.MASTERY}ms`,
          transitionDelay: `${TIMING.VENN_HOLD}ms`,
        } as React.CSSProperties
      }
    >
      <SiteText id="368c68512a53" value={MASTERY.line1} source="components/system/MasteryLabel.tsx"/>
      <br />
      <SiteText id="e953e77a6e4b" value={MASTERY.line2} source="components/system/MasteryLabel.tsx"/>
    </p>
  )
}

export default MasteryLabel
