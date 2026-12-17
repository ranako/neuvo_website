import { PageStructuredData } from './StructuredData'
import { absoluteUrl,pageSearch } from '@/lib/seo-config'
import type { ServiceData } from '@/components/services/service-data'

export function ServiceStructuredData({service}:{service:ServiceData}){
  const path=`/services/${service.slug}` as keyof typeof pageSearch
  return <PageStructuredData path={path} title={service.title} description={pageSearch[path].description}
    entity={{'@type':'Service',name:service.title,serviceType:service.title,url:absoluteUrl(path),
      description:service.intro,provider:{'@id':absoluteUrl('/#organization')}}}/>
}
