import 'server-only'
import type { DatabaseSync } from 'node:sqlite'
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { defaultDocument, validateDocument, type StudioDocument } from './schema'
import { studioStorageIssue } from './environment'

export const studioDirectory = process.env.STUDIO_DATA_DIR || path.join(process.cwd(),'.studio')
let connection: DatabaseSync | undefined
export function db(){
 const issue=studioStorageIssue();if(issue)throw new Error(issue)
 if(connection)return connection
 // Load only on supported persistent hosts, never during Vercel page rendering.
 const {DatabaseSync}=createRequire(import.meta.url)('node:sqlite') as typeof import('node:sqlite')
 mkdirSync(studioDirectory,{recursive:true})
 connection=new DatabaseSync(path.join(studioDirectory,'studio.sqlite'))
 connection.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,password TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY,body TEXT NOT NULL,revision INTEGER NOT NULL DEFAULT 0,updated TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS releases(id INTEGER PRIMARY KEY AUTOINCREMENT,body TEXT NOT NULL,note TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,name TEXT NOT NULL,mime TEXT NOT NULL,size INTEGER NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS attempts(key TEXT PRIMARY KEY,count INTEGER NOT NULL,until INTEGER NOT NULL);`)
 const now=new Date().toISOString()
 for(const id of ['draft','published'])connection.prepare('INSERT OR IGNORE INTO documents(id,body,updated) VALUES(?,?,?)').run(id,JSON.stringify(defaultDocument),now)
 return connection
}
/** Public pages must never depend on the availability of the editing database. */
export function readPublicDocument(){
 const fallback={document:defaultDocument,revision:0,updated:'1970-01-01T00:00:00.000Z'}
 if(studioStorageIssue())return fallback
 try{return readDocument('published')}catch(error){
  // Log the actual failure on persistent hosts; preserve the original site.
  console.error('Website Studio published document unavailable:',error)
  return fallback
 }
}
export function readDocument(id='published'):{document:StudioDocument;revision:number;updated:string}{
 const row=db().prepare('SELECT body,revision,updated FROM documents WHERE id=?').get(id) as {body:string;revision:number;updated:string}
 return {document:validateDocument(JSON.parse(row.body)),revision:row.revision,updated:row.updated}
}
export function saveDraft(document:StudioDocument,revision:number){
 const result=db().prepare('UPDATE documents SET body=?,revision=revision+1,updated=? WHERE id=\'draft\' AND revision=?').run(JSON.stringify(document),new Date().toISOString(),revision)
 if(!result.changes)throw new Error('CONFLICT')
 return readDocument('draft')
}
export function publish(revision:number,note:string){
 const database=db();database.exec('BEGIN IMMEDIATE')
 try{
  const draft=readDocument('draft');if(draft.revision!==revision)throw new Error('CONFLICT')
  const now=new Date().toISOString()
  const current=readDocument('published')
  database.prepare('INSERT INTO releases(body,note,created) VALUES(?,?,?)').run(JSON.stringify(current.document),'Before '+(note||'website update'),now)
  database.prepare('UPDATE documents SET body=?,revision=revision+1,updated=? WHERE id=\'published\'').run(JSON.stringify(draft.document),now)
  database.exec('COMMIT');return readDocument('published')
 }catch(error){database.exec('ROLLBACK');throw error}
}
export function history(){return db().prepare('SELECT id,note,created FROM releases ORDER BY id DESC LIMIT 50').all().map(row=>({...row})) as {id:number;note:string;created:string}[]}
