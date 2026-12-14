import { AdminStudio } from '@/components/studio/AdminStudio'
import { currentUser,configured,ensureSetupKey } from '@/lib/studio/auth'
import { readDocument,history } from '@/lib/studio/store'
import { studioStorageIssue } from '@/lib/studio/environment'
import Link from 'next/link'
import { supabaseConfigured } from '@/lib/studio/supabase'
export const dynamic='force-dynamic'
export const metadata={title:'Website Studio',robots:{index:false,follow:false}}
export default async function AdminPage(){
 const issue=studioStorageIssue()
 if(issue)return <StudioUnavailable message={issue}/>
 try{
 const user=await currentUser();const setup=!supabaseConfigured()&&!await configured();if(setup)await ensureSetupKey()
 return <AdminStudio initial={user?{...await readDocument('draft'),history:await history()}:null} setup={setup} email={user?.email||''} customStorage={Boolean(process.env.STUDIO_DATA_DIR)} hostedStorage={supabaseConfigured()}/>
 }catch(error){console.error('Website Studio initialization failed:',error);return <StudioUnavailable message="Website Studio storage could not be opened. Check the storage configuration, apply the Supabase migration, and set STUDIO_SETUP_KEY when creating a new hosted owner. Your public website remains available."/>}
}
function StudioUnavailable({message}:{message:string}){return <div className="studio-app studio-auth"><div className="studio-auth__body"><h1>Website Studio<br/><em>needs storage.</em></h1><p>{message}</p><p>Content editing is unavailable on this deployment. The local admin and its existing data have not been changed.</p><Link href="/" className="studio-primary" style={{display:'inline-flex',padding:'12px 18px',borderRadius:7,textDecoration:'none'}}>Back to website</Link></div></div>}
