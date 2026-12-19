import type { MetadataRoute } from 'next'
import { absoluteUrl,pageSearch } from '@/lib/seo-config'
import { projectLists } from '@/lib/studio/collections'
import { readPublicDocument } from '@/lib/studio/store'
import { WORK_PROGRAMMES } from '@/lib/work-programmes'
export const dynamic = 'force-dynamic'

export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  const {projects}=projectLists((await readPublicDocument()).document.collections)
  const paths=[...Object.keys(pageSearch),'/privacy','/terms',...WORK_PROGRAMMES.map(item=>`/work/category/${item.id}`),
    ...projects.map(item=>`/work/${item.slug}`)]
  // Omit lastModified rather than presenting every request as a content update.
  return [...new Set(paths)].map(path=>({url:absoluteUrl(path)}))
}
