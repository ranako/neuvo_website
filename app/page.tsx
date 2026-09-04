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

      {/*
        Works pins on its last screenful while System rides up over it.

        The wrapper owns two things Works used to carry itself, because
        `position: sticky` cannot also be `relative` and a negative margin on a
        sticky element fights its own offset:

         - `-mt-[100svh]`, the pull-up into the tail of Showreel's track
         - `z-10`, so the whole group paints over the Showreel card

        The track below Works is what Works stays stuck through, and it is
        exactly the span System covers with its own negative margin — so Works
        holds still for precisely as long as System takes to cover it.
      */}
      <div className="relative z-10 -mt-[100svh]">
        <Works />
        {/*
          The track Works stays stuck through, and exactly the span System
          covers with its own negative margin.

          A FULL VIEWPORT, which is the whole point. The pin has to last
          exactly as long as the cover: System needs 100svh of scrolling to
          climb from the viewport's bottom edge to its top, so at 85svh Works
          came unstuck with 15svh still to go and visibly slid up out from
          under it. Showreel already gets this right above — see its `TRACK`.

          System carries `lg:min-h-[100svh]` so it is never shorter than the
          overlap; without it, a narrow desktop window left System at 855px
          against a 900px viewport and it never finished covering.

          Desktop only: with no track the wrapper is exactly as tall as Works,
          so sticky has zero travel and the pin disables itself below `lg`,
          where the field is stacked and the section is short anyway.
        */}
        <div aria-hidden className="hidden lg:block lg:h-[100svh]" />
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
      <div className="relative z-30">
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
