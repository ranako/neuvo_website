import { AdminStudio } from '@/components/studio/AdminStudio'
import { currentUser,configured,ensureSetupKey } from '@/lib/studio/auth'
import { readDocument,history } from '@/lib/studio/store'
import { studioStorageIssue } from '@/lib/studio/environment'
import Link from 'next/link'
export const dynamic='force-dynamic'
export const metadata={title:'Website Studio',robots:{index:false,follow:false}}
export default async function AdminPage(){
 const issue=studioStorageIssue()
 if(issue)return <StudioUnavailable message={issue}/>
 try{
 const user=await currentUser();const setup=!configured();if(setup)ensureSetupKey()
 return <AdminStudio initial={user?{...readDocument('draft'),history:history()}:null} setup={setup} email={user?.email||''} customStorage={Boolean(process.env.STUDIO_DATA_DIR)}/>
 }catch(error){console.error('Website Studio initialization failed:',error);return <StudioUnavailable message="Website Studio storage could not be opened. Check the server's data directory and permissions. Your public website remains available."/>}
}
function StudioUnavailable({message}:{message:string}){return <div className="studio-app studio-auth"><div className="studio-auth__body"><h1>Website Studio<br/><em>needs storage.</em></h1><p>{message}</p><p>Content editing is unavailable on this deployment. The local admin and its existing data have not been changed.</p><Link href="/" className="studio-primary" style={{display:'inline-flex',padding:'12px 18px',borderRadius:7,textDecoration:'none'}}>Back to website</Link></div></div>}
