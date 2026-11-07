import type { Metadata } from 'next'
import WhyUsPage from '@/components/why-us/WhyUsPage'
import './why-us.css'

export const metadata: Metadata = { title: 'Why Us', description: 'No leaks. Privacy with design. Discover the Neuvo Haus process, capabilities, work and client stories.' }

export default function Page() { return <WhyUsPage /> }
