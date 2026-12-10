import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Work' }

/**
 * Temporary blank destination for a project card. Real project pages will
 * replace this; the card links already carry the right slugs.
 */
export default function ProjectPage() {
  return <main className="min-h-[100svh] bg-[#0f0e0b]" />
}
