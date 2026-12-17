import { LegalDocument } from '@/components/legal/LegalDocument'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { pageMetadata } from '@/lib/seo'
const page={path:'/privacy',title:'Privacy Policy',description:'Read the Neuvo privacy policy: information collection, use, security, cookies, retention, user rights and contact details. Effective January 1, 2026.'}
export const generateMetadata=()=>pageMetadata(page)
export default function PrivacyPage(){return <><PageStructuredData {...page}/><LegalDocument kind="privacy"/></>}
