import type { MetadataRoute } from 'next'
import { readPublicDocument } from '@/lib/studio/store'
export default async function manifest():Promise<MetadataRoute.Manifest> {
  const {document}=await readPublicDocument()
  return {name:document.brand.name,short_name:document.brand.name,description:'Independent creative studio',start_url:'/',display:'browser',
    background_color:'#FFF9F7',theme_color:'#FFF9F7',icons:[{src:'/icons/neuvo-icon.png',sizes:'192x192',type:'image/png'}]}
}
