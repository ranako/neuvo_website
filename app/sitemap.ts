import type { MetadataRoute } from 'next'
import { absoluteUrl,pageSearch } from '@/lib/seo-config'
import { WORK_CASES } from '@/lib/work-cases'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
import { PROJECTS } from '@/lib/works'

export default function sitemap():MetadataRoute.Sitemap {
  const paths=[...Object.keys(pageSearch),'/privacy','/terms',...WORK_PROGRAMMES.map(item=>`/work/category/${item.id}`),
    ...WORK_CASES.map(item=>`/work/${item.slug}`),...PROJECTS.map(item=>`/work/${item.slug}`)]
  // Omit lastModified rather than presenting every request as a content update.
  return [...new Set(paths)].map(path=>({url:absoluteUrl(path)}))
}
