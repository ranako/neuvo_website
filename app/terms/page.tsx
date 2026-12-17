import { LegalDocument } from '@/components/legal/LegalDocument'
import { PageStructuredData } from '@/components/seo/StructuredData'
import { pageMetadata } from '@/lib/seo'
const page={path:'/terms',title:'Terms & Conditions',description:'Read the Neuvo Haus terms and conditions for services, project delivery, payments, revisions, ownership and confidentiality. Effective January 1, 2026.'}
export const generateMetadata=()=>pageMetadata(page)
export default function TermsPage(){return <><PageStructuredData {...page}/><LegalDocument kind="terms"/></>}
