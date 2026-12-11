import type { Metadata } from 'next'
import { WorkGallery } from '@/components/work/WorkGallery'
export const metadata: Metadata = { title:'Work', description:'Explore the Neuvo Haus project collection, from identity to digital experiences.' }
export default function WorkIndexPage() { return <WorkGallery /> }
