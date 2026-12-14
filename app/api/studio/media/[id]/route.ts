import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getMedia,signedMediaUrl,studioDirectory } from '@/lib/studio/store'
import { studioStorageIssue } from '@/lib/studio/environment'
import { supabaseConfigured } from '@/lib/studio/supabase'
export const runtime='nodejs'
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const issue=studioStorageIssue();if(issue)return new Response('Media storage is not configured on this deployment.',{status:503})
 const {id}=await params;if(!/^[\da-f-]{36}$/.test(id))return new Response('Not found',{status:404})
 try{
 const media=await getMedia(id);if(!media)return new Response('Not found',{status:404})
 if(supabaseConfigured())return new Response(null,{status:307,headers:{Location:await signedMediaUrl(id),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
  const data=await readFile(path.join(studioDirectory,id));const headers={'Content-Type':media.mime,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'public, max-age=31536000, immutable','Accept-Ranges':'bytes'}
  const range=request.headers.get('range')
  if(range){const match=/^bytes=(\d+)-(\d*)$/.exec(range);if(!match)return new Response(null,{status:416});const start=Number(match[1]),end=Math.min(Number(match[2]||data.length-1),data.length-1);if(start>end||start>=data.length)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${data.length}`}});return new Response(data.subarray(start,end+1),{status:206,headers:{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':String(end-start+1)}})}
  return new Response(data,{headers:{...headers,'Content-Length':String(data.length)}})
 }catch{return new Response('Not found',{status:404})}
}
