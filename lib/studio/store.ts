import 'server-only'
import { cache } from 'react'
import { defaultDocument,validateDocument,type StudioDocument } from './schema'
import * as local from './local-store'
import { studioStorageIssue } from './environment'
import { supabase,supabaseConfigured,storageError,mediaBucket } from './supabase'
export { db,studioDirectory } from './local-store'
export type DocumentRecord={document:StudioDocument;revision:number;updated:string}
export type MediaRecord={id:string;name:string;mime:string;size:number;created:string}
const record=(row:{body:unknown;revision:number;updated:string}):DocumentRecord=>({document:validateDocument(row.body),revision:row.revision,updated:row.updated})
export const readPublicDocument=cache(async():Promise<DocumentRecord>=>{
 const fallback={document:defaultDocument,revision:0,updated:'1970-01-01T00:00:00.000Z'}
 if(studioStorageIssue())return fallback
 try{return await readDocument('published')}catch(error){console.error('Website Studio published document unavailable:',error);return fallback}
})
export async function readDocument(id='published'):Promise<DocumentRecord>{
 if(!supabaseConfigured())return local.readDocument(id)
 const {data,error}=await supabase().from('studio_documents').select('body,revision,updated').eq('id',id).single();storageError(error);if(!data)throw new Error('Run the Supabase Studio migration first.');return record(data)
}
export async function saveDraft(document:StudioDocument,revision:number){
 if(!supabaseConfigured())return local.saveDraft(document,revision)
 const {data,error}=await supabase().rpc('studio_save_draft',{content:document,expected_revision:revision});storageError(error);if(!data?.[0])throw new Error('Studio document update returned no row.');return record(data[0])
}
export async function publish(revision:number,note:string){
 if(!supabaseConfigured())return local.publish(revision,note)
 const {data,error}=await supabase().rpc('studio_publish',{expected_revision:revision,release_note:note});storageError(error);if(!data?.[0])throw new Error('Studio document update returned no row.');return record(data[0])
}
export async function history():Promise<{id:number;note:string;created:string}[]>{
 if(!supabaseConfigured())return local.history()
 const {data,error}=await supabase().from('studio_releases').select('id,note,created').order('id',{ascending:false}).limit(50);storageError(error);return data||[]
}
export async function readRelease(id:number){
 if(!supabaseConfigured()){const row=local.db().prepare('SELECT body FROM releases WHERE id=?').get(id) as {body:string}|undefined;return row?validateDocument(JSON.parse(row.body)):null}
 const {data,error}=await supabase().from('studio_releases').select('body').eq('id',id).maybeSingle();storageError(error);return data?validateDocument(data.body):null
}
export async function listMedia():Promise<MediaRecord[]>{
 if(!supabaseConfigured())return local.db().prepare('SELECT * FROM media ORDER BY created DESC').all() as MediaRecord[]
 const {data,error}=await supabase().from('studio_media').select('*').order('created',{ascending:false});storageError(error);return data||[]
}
export async function getMedia(id:string):Promise<MediaRecord|null>{
 if(!supabaseConfigured())return local.db().prepare('SELECT * FROM media WHERE id=?').get(id) as MediaRecord|null
 const {data,error}=await supabase().from('studio_media').select('*').eq('id',id).maybeSingle();storageError(error);return data
}
export async function insertMedia(item:MediaRecord){
 if(!supabaseConfigured()){local.db().prepare('INSERT INTO media VALUES(?,?,?,?,?)').run(item.id,item.name,item.mime,item.size,item.created);return}
 storageError((await supabase().from('studio_media').insert(item)).error)
}
export async function signedMediaUrl(id:string){const {data,error}=await supabase().storage.from(mediaBucket).createSignedUrl(id,3600);storageError(error);if(!data)throw new Error('Media is unavailable.');return data.signedUrl}
