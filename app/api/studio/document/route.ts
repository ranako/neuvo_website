import { NextResponse } from 'next/server'
import { requireUser,checkOrigin } from '@/lib/studio/auth'
import { readDocument,saveDraft,publish,history,readRelease } from '@/lib/studio/store'
import { validateDocument } from '@/lib/studio/schema'
import { lockedMemberPhotoError } from '@/lib/studio/locked-member-portrait'
import { revalidatePath } from 'next/cache'
import { studioStorageIssue } from '@/lib/studio/environment'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(){const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503});try{await requireUser();return NextResponse.json({...await readDocument('draft'),history:await history()},{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Sign in to continue.'},{status:401})}}
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  await requireUser();checkOrigin(request)
  if(Number(request.headers.get('content-length')||0)>4_500_000)throw new Error('Document is too large.')
  const body=await request.json()
  if((body.action==='publish'||body.action==='restore') && Object.hasOwn(body,'document'))throw new Error('Save changes to the draft before publishing or restoring.')
  if(body.action==='publish'){await publish(Number(body.revision),String(body.note||'Website update').slice(0,200));revalidatePath('/','layout');return NextResponse.json({...await readDocument('draft'),history:await history()})}
  if(body.action==='restore'){
   const document=await readRelease(Number(body.id))
   if(!document)throw new Error('Release not found.')
   return NextResponse.json({...await saveDraft(document,Number(body.revision)),history:await history()})
  }
  const document=validateDocument(body.document,{enforcePortraitLock:true})
  const revision=Number(body.revision)
  if(!document.collections?.members){
   const current=await readDocument('draft')
   if(current.revision!==revision)throw new Error('CONFLICT')
   if(current.document.collections?.members)throw new Error(lockedMemberPhotoError)
  }
  return NextResponse.json({...await saveDraft(document,revision),history:await history()})
 }catch(error){const message=(error as Error).message;return NextResponse.json({error:message==='CONFLICT'?'This draft changed in another window. Reload before saving.':message},{status:message==='UNAUTHORIZED'?401:message==='CONFLICT'?409:400})}
}
