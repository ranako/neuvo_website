import type { Metadata } from 'next'
import { ServicePage } from '@/components/services/BrandingPage'
import './branding.css'
import { services } from '@/components/services/service-data'

export const metadata: Metadata = {
  title: 'Branding',
  description: 'Brand strategy, identity and guidelines by Neuvo Haus. A clear idea, expressed consistently everywhere your brand meets the world.',
}
export default function Page() { return <ServicePage service={services.branding} /> }
