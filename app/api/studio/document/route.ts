import { NextResponse } from 'next/server'
import { requireUser,checkOrigin } from '@/lib/studio/auth'
import { readDocument,saveDraft,publish,history,db } from '@/lib/studio/store'
import { validateDocument } from '@/lib/studio/schema'
import { revalidatePath } from 'next/cache'
import { studioStorageIssue } from '@/lib/studio/environment'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(){const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503});try{await requireUser();return NextResponse.json({...readDocument('draft'),history:history()},{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Sign in to continue.'},{status:401})}}
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  await requireUser();checkOrigin(request)
  if(Number(request.headers.get('content-length')||0)>4_500_000)throw new Error('Document is too large.')
  const body=await request.json()
  if(body.action==='publish'){publish(Number(body.revision),String(body.note||'Website update').slice(0,200));revalidatePath('/','layout');return NextResponse.json({...readDocument('draft'),history:history()})}
  if(body.action==='restore'){
   const row=db().prepare('SELECT body FROM releases WHERE id=?').get(Number(body.id)) as {body:string}|undefined
   if(!row)throw new Error('Release not found.')
   return NextResponse.json({...saveDraft(validateDocument(JSON.parse(row.body)),Number(body.revision)),history:history()})
  }
  return NextResponse.json({...saveDraft(validateDocument(body.document),Number(body.revision)),history:history()})
 }catch(error){const message=(error as Error).message;return NextResponse.json({error:message==='CONFLICT'?'This draft changed in another window. Reload before saving.':message},{status:message==='UNAUTHORIZED'?401:message==='CONFLICT'?409:400})}
}
