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
  return data ? { title: data.title, description: data.intro } : { title: 'Service not found' }
}
export default async function Page({ params }: Props) {
  const data = getService((await params).service)
  if (!data) notFound()
  return <ServicePage key={data.slug} service={data} />
}
