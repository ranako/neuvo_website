import { NextResponse } from 'next/server'
import { requireUser,checkOrigin } from '@/lib/studio/auth'
import { listMedia } from '@/lib/studio/store'
import { saveMedia,prepareMedia,completeMedia } from '@/lib/studio/media-storage'
import { studioStorageIssue } from '@/lib/studio/environment'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=60
export async function GET(){const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503});try{await requireUser();return NextResponse.json(await listMedia(),{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Sign in to continue.'},{status:401})}}
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  await requireUser();checkOrigin(request)
  if(request.headers.get('content-type')?.includes('application/json')){
   if(Number(request.headers.get('content-length')||0)>4096)throw new Error('Upload request is too large.')
   const body=await request.json()
   if(body.action==='prepare')return NextResponse.json(await prepareMedia(String(body.name||''),Number(body.size)))
   if(body.action==='complete')return NextResponse.json(await completeMedia(String(body.id||'')))
   throw new Error('Invalid upload action.')
  }
  if(Number(request.headers.get('content-length')||0)>31*1024*1024)throw new Error('Maximum upload size is 30 MB.')
  const data=await request.formData(),file=data.get('file')
  if(!(file instanceof File)||file.size>30*1024*1024||!file.size)throw new Error('Choose a file up to 30 MB.')
  return NextResponse.json(await saveMedia(Buffer.from(await file.arrayBuffer()),file.name))
 }catch(error){return NextResponse.json({error:(error as Error).message},{status:(error as Error).message==='UNAUTHORIZED'?401:400})}
}
