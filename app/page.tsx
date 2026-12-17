import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { HeroShowreel } from '@/components/sections/HeroShowreel'
import { Works } from '@/components/sections/Works'
import { System } from '@/components/sections/System'
import { ClientReviews } from '@/components/sections/ClientReviews'
import { NeuvoCursor } from '@/components/cursor/NeuvoCursor'

export const generateMetadata=()=>knownPageMetadata('/')

export default function Home() {
  return (
    <><PageStructuredData path="/" {...pageSearch['/']} type="WebPage"/>
    <>
      <HeroShowreel />

      {/* Works owns its native sticky 3D gallery; System follows after the last project. */}
      <div className="home-work-cover relative z-10">
        <Works />
      </div>

      <System />

      {/* The final white section uncovers the shared footer below it. */}
      <div className="relative z-30 overflow-clip rounded-b-[var(--neuvo-shell-radius)]">
        <ClientReviews />
      </div>

      {/*
        The section cursors. Fixed and pointer-events:none, so DOM order does
        not matter — it sits here because it belongs to the page rather than to
        any one section. Mounted on this route only: it exists for #system and
        #client-reviews, which no other route has.
      */}
      <NeuvoCursor />
    </>
  </>
  )
}
