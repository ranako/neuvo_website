import { knownPageMetadata } from '@/lib/seo'
import { pageSearch } from '@/lib/seo-config'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { WorkGallery } from '@/components/work/WorkGallery'
export const generateMetadata=()=>knownPageMetadata('/work')

export default function WorkIndexPage() { return <><PageStructuredData path="/work" {...pageSearch['/work']} type="CollectionPage"/><WorkGallery /></> }
