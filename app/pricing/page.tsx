import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'

import { SiteText, SiteElement } from '@/components/studio/SiteContent'
import Link from 'next/link'
import { PricingPlans } from '@/components/pricing/PricingPlans'
import './pricing.css'

export const generateMetadata=()=>knownPageMetadata('/pricing')

export default function PricingPage() {
  return (
    <><PageStructuredData path="/pricing" {...pageSearch['/pricing']} type="WebPage"/>
    <div className="pricing-page">
      <section className="pricing-hero" aria-labelledby="pricing-heading">
        <header className="pricing-hero__header">
          <SiteElement component={Link} cmsId="c5c93194ad73" cmsSource="app/pricing/page.tsx" href="/" aria-label="Neuvo Haus home">
            <SiteElement component={"img"} cmsId="974cddb1ab11" cmsSource="app/pricing/page.tsx" src="/images/contact/neuvo-logo.svg" alt="Neuvo Haus" />
          </SiteElement>
          <SiteElement component={Link} cmsId="edb33d728aae" cmsSource="app/pricing/page.tsx" className="pricing-hero__hello" href="/contact"><SiteText id="3c1a29fd9a9f" value={"Say Hello"} source="app/pricing/page.tsx"/></SiteElement>
        </header>
        <div className="pricing-hero__content">
          <h1 id="pricing-heading"><span><SiteText id="c8c142cb71c3" value={"The cost of being"} source="app/pricing/page.tsx"/></span><strong><SiteText id="e3a3be52d194" value={"Remembered"} source="app/pricing/page.tsx"/></strong></h1>
          <p><SiteText id="66f4e989d1cf" value={"Your creative investment starts here"} source="app/pricing/page.tsx"/></p>
          <SiteElement component={Link} cmsId="ac5a59e47bbb" cmsSource="app/pricing/page.tsx" className="pricing-hero__booking" href="/contact#schedule">
            <span><SiteText id="ea40f9979f63" value={"Book A Meeting"} source="app/pricing/page.tsx"/></span>
            <span className="pricing-hero__meeting-icon" aria-hidden="true"><SiteElement component={"img"} cmsId="13811dc02785" cmsSource="app/pricing/page.tsx" src="/images/pricing/meeting.svg" alt="" /></span>
          </SiteElement>
        </div>
      </section>
      <PricingPlans />
      <section className="pricing-custom" aria-labelledby="pricing-custom-heading">
        <h2 id="pricing-custom-heading"><SiteText id="855f96cf54f8" value={"Need Something"} source="app/pricing/page.tsx"/><br /><em><SiteText id="ed48b327938e" value={"Custom"} source="app/pricing/page.tsx"/></em></h2>
        <p><SiteText id="6e52bc3e2e8d" value={"Have a unique project in mind? We love challenges. Let’s discuss your specific requirements and create a tailored solution."} source="app/pricing/page.tsx"/></p>
        <SiteElement component={Link} cmsId="485a7ccae1e0" cmsSource="app/pricing/page.tsx" href="/contact#schedule" className="pricing-custom__cta"><SiteText id="de7e1be4ef68" value={"Get A Custom Quote"} source="app/pricing/page.tsx"/></SiteElement>
      </section>
    </div>
  </>
  )
}
