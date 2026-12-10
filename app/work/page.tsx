import type { Metadata } from 'next'
import { Works } from '@/components/sections/Works'

export const metadata: Metadata = { title: 'Work', description: 'Explore selected identity, digital and motion work from Neuvo Haus.' }

export default function WorkIndexPage() {
  return <Works />
}
