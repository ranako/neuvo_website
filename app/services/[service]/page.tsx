import { knownPageMetadata } from '@/lib/seo'
import { ServiceStructuredData } from '@/components/seo/ServiceStructuredData'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ServicePage } from '@/components/services/BrandingPage'
import { services, type ServiceSlug } from '@/components/services/service-data'
import '../branding/branding.css'

type Props = { params: Promise<{ service: string }> }
function getService(slug: string) {
  return Object.prototype.hasOwnProperty.call(services, slug) ? services[slug as ServiceSlug] : undefined
}
export function generateStaticParams() {
  return Object.keys(services).filter(service => service !== 'branding').map(service => ({ service }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = getService((await params).service)
  return data ? knownPageMetadata(`/services/${data.slug}`) : { title: 'Service not found', robots:{index:false,follow:false} }
}
export default async function Page({ params }: Props) {
  const data = getService((await params).service)
  if (!data) notFound()
  return <><ServiceStructuredData service={data}/><ServicePage key={data.slug} service={data} /></>
}
