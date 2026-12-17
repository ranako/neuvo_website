import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import WhyUsPage from '@/components/why-us/WhyUsPage'
import './why-us.css'

export const generateMetadata=()=>knownPageMetadata('/why-us')

export default function Page() { return <><PageStructuredData path="/why-us" {...pageSearch['/why-us']} type="WebPage"/><WhyUsPage /></> }
