import { readPublicDocument } from '@/lib/studio/store'
import { absoluteUrl,studioDescription } from '@/lib/seo-config'
import { services } from '@/components/services/service-data'
import { studioEmail } from '@/lib/studio/site-links'

export async function GET(){
  const {document}=await readPublicDocument(),name=document.brand.name
  const text=`# ${name}\n\n> ${document.brand.description||studioDescription}\n\n${name} connects strategy, design and technology. The studio's website lists India / Remote as its location.\n\n## Studio\n\n- [Home](${absoluteUrl('/')}): Studio overview.\n- [Our story](${absoluteUrl('/our-story')}): The team and its approach.\n- [Why us](${absoluteUrl('/why-us')}): Process and working relationship.\n- [Work](${absoluteUrl('/work')}): Project portfolio by discipline.\n- [Pricing](${absoluteUrl('/pricing')}): Service and project options.\n- [Contact](${absoluteUrl('/contact')}): Send a project inquiry or book a conversation.\n\n## Services\n\n${Object.values(services).map(service=>`- [${service.title}](${absoluteUrl('/services/'+service.slug)}): ${service.intro}`).join('\n')}\n\n## Contact\n\n- Email: ${studioEmail(document.links)}\n\n## Scope\n\nUse the linked pages as the source for current services and project details. Portfolio entries do not establish endorsements or ongoing client relationships. Pricing and timing depend on project scope. This file is a discovery aid, not an indexing or citation guarantee.\n`
  return new Response(text,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300'}})
}
