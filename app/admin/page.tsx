import { AdminStudio } from '@/components/studio/AdminStudio'
import { currentUser,configured,ensureSetupKey } from '@/lib/studio/auth'
import { readDocument,history } from '@/lib/studio/store'
export const dynamic='force-dynamic'
export const metadata={title:'Website Studio',robots:{index:false,follow:false}}
export default async function AdminPage(){
 const user=await currentUser();const setup=!configured();if(setup)ensureSetupKey()
 return <AdminStudio initial={user?{...readDocument('draft'),history:history()}:null} setup={setup} email={user?.email||''} customStorage={Boolean(process.env.STUDIO_DATA_DIR)}/>
}
