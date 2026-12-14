import 'server-only'
import { writeFile,unlink } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { db,studioDirectory,insertMedia,type MediaRecord } from './store'
import { supabase,supabaseConfigured,storageError,mediaBucket } from './supabase'
import { verifiedMediaType } from './media-validation'
const maxSize=30*1024*1024
export async function saveMedia(bytes:Buffer,name:string,id=randomUUID()):Promise<MediaRecord>{
 if(!bytes.length||bytes.length>maxSize)throw new Error('Choose a file up to 30 MB.')
 const mime=verifiedMediaType(bytes,name),item={id,name:name.slice(0,160),mime,size:bytes.length,created:new Date().toISOString()}
 if(supabaseConfigured()){
  storageError((await supabase().storage.from(mediaBucket).upload(id,bytes,{contentType:mime,upsert:false})).error)
  try{await insertMedia(item)}catch(error){await supabase().storage.from(mediaBucket).remove([id]);throw error}
 }else{
  db();await writeFile(path.join(studioDirectory,id),bytes,{flag:'wx'})
  try{await insertMedia(item)}catch(error){await unlink(path.join(studioDirectory,id));throw error}
 }
 return item
}
export async function prepareMedia(name:string,size:number){
 if(!supabaseConfigured())throw new Error('Direct uploads require Supabase.')
 if(!Number.isSafeInteger(size)||size<=0||size>maxSize||!name||name.length>160)throw new Error('Choose a file up to 30 MB with a shorter file name.')
 const id=randomUUID(),client=supabase()
 storageError((await client.from('studio_uploads').insert({id,name,size,expires:new Date(Date.now()+600000).toISOString()})).error)
 const {data,error}=await client.storage.from(mediaBucket).createSignedUploadUrl(id)
 if(error){await client.from('studio_uploads').delete().eq('id',id);storageError(error)}
 return {id,signedUrl:data!.signedUrl}
}
export async function completeMedia(id:string){
 if(!supabaseConfigured()||!/^[\da-f-]{36}$/.test(id))throw new Error('Invalid upload.')
 const client=supabase()
 // Atomic claim prevents concurrent finalizers deleting another successful file.
 const {data:pending,error}=await client.from('studio_uploads').delete().eq('id',id).gt('expires',new Date().toISOString()).select('id,name,size').maybeSingle();storageError(error)
 if(!pending)throw new Error('Upload expired or already completed. Upload the file again.')
 try{
  const {data:blob,error:downloadError}=await client.storage.from(mediaBucket).download(id);storageError(downloadError)
  if(!blob||blob.size!==pending.size||blob.size>maxSize)throw new Error('Uploaded file size does not match.')
  const bytes=Buffer.from(await blob.arrayBuffer()),mime=verifiedMediaType(bytes,pending.name)
  if(blob.type!==mime)storageError((await client.storage.from(mediaBucket).update(id,bytes,{contentType:mime})).error)
  const item:MediaRecord={id,name:pending.name,mime,size:bytes.length,created:new Date().toISOString()};await insertMedia(item);return item
 }catch(error){await client.storage.from(mediaBucket).remove([id]);throw error}
}
