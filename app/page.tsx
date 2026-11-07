import { Hero } from '@/components/sections/Hero'
import { Showreel } from '@/components/sections/Showreel'
import { Works } from '@/components/sections/Works'
import { System } from '@/components/sections/System'
import { ClientReviews } from '@/components/sections/ClientReviews'
import { RecentEvents } from '@/components/sections/RecentEvents'
import { NeuvoCursor } from '@/components/cursor/NeuvoCursor'

export default function Home() {
  return (
    <>
      <Hero />
      <Showreel />

      {/* Works owns its horizontal pin and the handoff into System. */}
      <div className="relative z-10 -mt-[100svh]">
        <Works />
      </div>

      <System />

      {/*
        Client Reviews pins on its last screenful while Recent Events rides up
        over it — the same hand-off Works and System have above, built the same
        way, so the two read as one idea rather than two tricks.

        The wrapper exists to BOUND the pin. Sticky travel is limited by the
        containing block, so without a wrapper Reviews would take the whole
        document as its bounds and stay stuck to the foot of the page instead
        of releasing once Recent Events has covered it.
      */}
      <div className="relative z-30 overflow-clip rounded-b-[var(--neuvo-shell-radius)]">
        <ClientReviews />
        {/*
          The track Reviews stays stuck through, and exactly the span Recent
          Events covers with its own negative margin — so Reviews holds still
          for precisely as long as Recent Events takes to cover it.

          A full viewport, for the same reason as the Works track above: the
          pin must outlast the cover, or the section underneath slides away
          while it is still visible. Recent Events is `min-h-[100svh]`, so it
          is never shorter than the overlap.

          Desktop only: with no track the wrapper is exactly as tall as the
          section, sticky has zero travel, and the pin disables itself below
          `lg` — which is also where the negative margin stops.
        */}
        <div aria-hidden className="hidden lg:block lg:h-[100svh]" />
      </div>

      <RecentEvents />
      {/* Next sections follow here, one reviewed section at a time. */}

      {/*
        The section cursors. Fixed and pointer-events:none, so DOM order does
        not matter — it sits here because it belongs to the page rather than to
        any one section. Mounted on this route only: it exists for #system and
        #client-reviews, which no other route has.
      */}
      <NeuvoCursor />
    </>
  )
}
