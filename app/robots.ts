import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/seo-config'

export default function robots():MetadataRoute.Robots {
  // Preserve the previously unrestricted public crawl policy, including GPTBot
  // and Google-Extended. Search retrieval is not the same as model training.
  // Specific search groups repeat the private exclusions: groups do not merge.
  const disallow=['/admin','/api/','/*?*studio-preview=*']
  return {rules:[{userAgent:'*',allow:'/',disallow},
    {userAgent:['Googlebot','Bingbot','OAI-SearchBot','PerplexityBot'],allow:'/',disallow}],sitemap:absoluteUrl('/sitemap.xml')}
}
