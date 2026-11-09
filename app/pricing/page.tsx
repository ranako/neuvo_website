import type { Metadata } from 'next'
import Link from 'next/link'
import { PricingPlans } from '@/components/pricing/PricingPlans'
import './pricing.css'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'The cost of being remembered. Your creative investment starts here with Neuvo Haus.',
}

export default function PricingPage() {
  return (
    <div className="pricing-page">
      <section className="pricing-hero" aria-labelledby="pricing-heading">
        <header className="pricing-hero__header">
          <Link href="/" aria-label="Neuvo Haus home">
            <img src="/images/contact/neuvo-logo.svg" alt="Neuvo Haus" />
          </Link>
          <Link className="pricing-hero__hello" href="/contact">Say Hello</Link>
        </header>
        <div className="pricing-hero__content">
          <h1 id="pricing-heading"><span>The cost of being</span><strong>Remembered</strong></h1>
          <p>Your creative investment starts here</p>
          <Link className="pricing-hero__booking" href="/contact#schedule">
            <span>Book A Meeting</span>
            <span className="pricing-hero__meeting-icon" aria-hidden="true"><img src="/images/pricing/meeting.svg" alt="" /></span>
          </Link>
        </div>
      </section>
      <PricingPlans />
      <section className="pricing-custom" aria-labelledby="pricing-custom-heading">
        <h2 id="pricing-custom-heading">Need Something<br /><em>Custom</em></h2>
        <p>Have a unique project in mind? We love challenges. Let&rsquo;s discuss your specific requirements and create a tailored solution.</p>
        <Link href="/contact#schedule" className="pricing-custom__cta">Get A Custom Quote</Link>
      </section>
    </div>
  )
}
