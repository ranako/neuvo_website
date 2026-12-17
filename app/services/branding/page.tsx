import { knownPageMetadata } from '@/lib/seo'
import { ServiceStructuredData } from '@/components/seo/ServiceStructuredData'
import { ServicePage } from '@/components/services/BrandingPage'
import './branding.css'
import { services } from '@/components/services/service-data'

export const generateMetadata=()=>knownPageMetadata('/services/branding')
export default function Page() { return <><ServiceStructuredData service={services.branding}/><ServicePage service={services.branding} /></> }
