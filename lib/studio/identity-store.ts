import 'server-only'
import { db } from './local-store'
import { supabase,supabaseConfigured,storageError } from './supabase'
export async function ownerExists(){
 if(!supabaseConfigured())return Boolean(db().prepare('SELECT id FROM users LIMIT 1').get())
 const {data,error}=await supabase().from('studio_users').select('id').limit(1);storageError(error);return Boolean(data?.length)
}
export async function findOwner(email:string):Promise<{id:number;password:string}|null>{
 if(!supabaseConfigured())return db().prepare('SELECT id,password FROM users WHERE email=?').get(email) as {id:number;password:string}|null
 const {data,error}=await supabase().from('studio_users').select('id,password').eq('email',email).maybeSingle();storageError(error);return data
}
export async function addOwner(email:string,password:string){
 if(!supabaseConfigured()){
  const database=db();database.exec('BEGIN IMMEDIATE');try{if(database.prepare('SELECT id FROM users LIMIT 1').get())throw new Error('Setup is already complete.');const result=database.prepare('INSERT INTO users(email,password) VALUES(?,?)').run(email,password);database.exec('COMMIT');return Number(result.lastInsertRowid)}catch(error){database.exec('ROLLBACK');throw error}
 }
 const {data,error}=await supabase().rpc('studio_create_owner',{owner_email:email,password_digest:password});storageError(error);return Number(data)
}
export async function sessionUser(token:string):Promise<{id:number;email:string}|null>{
 if(!supabaseConfigured())return db().prepare('SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?').get(token,Date.now()) as {id:number;email:string}|null
 const {data,error}=await supabase().from('studio_sessions').select('studio_users(id,email)').eq('token',token).gt('expires',Date.now()).maybeSingle();storageError(error);return (data?.studio_users||null) as unknown as {id:number;email:string}|null
}
export async function addSession(token:string,userId:number){
 if(!supabaseConfigured()){db().prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());db().prepare('INSERT INTO sessions VALUES(?,?,?)').run(token,userId,Date.now()+28800000);return}
 storageError((await supabase().from('studio_sessions').delete().lt('expires',Date.now())).error)
 storageError((await supabase().from('studio_sessions').insert({token,user_id:userId,expires:Date.now()+28800000})).error)
}
export async function removeSession(token:string){
 if(!supabaseConfigured()){db().prepare('DELETE FROM sessions WHERE token=?').run(token);return}
 storageError((await supabase().from('studio_sessions').delete().eq('token',token)).error)
}
export async function recordAttempt(key:string){
 if(!supabaseConfigured()){const database=db(),now=Date.now(),row=database.prepare('SELECT count,until FROM attempts WHERE key=?').get(key) as {count:number;until:number}|undefined;if(row&&row.until>now&&row.count>=10)return false;database.prepare('INSERT INTO attempts VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET count=?,until=?').run(key,1,now+900000,row&&row.until>now?row.count+1:1,row&&row.until>now?row.until:now+900000);return true}
 const {data,error}=await supabase().rpc('studio_throttle',{attempt_key:key});storageError(error);return Boolean(data)
}
