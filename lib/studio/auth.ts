import 'server-only'
import { cookies } from 'next/headers'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { db,studioDirectory } from './local-store'
import { supabaseConfigured } from './supabase'
import { ownerExists,sessionUser,addSession,removeSession,recordAttempt } from './identity-store'
import { approvedAdminEmail } from './admin-access'
import { studioAuthClient } from './supabase-auth'
export const sessionCookie='neuvo-studio'
const hash=(s:string)=>createHash('sha256').update(s).digest('hex')
export function passwordHash(password:string){const salt=randomBytes(32).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex')}
export function verifyPassword(password:string,stored:string){const [salt,key]=stored.split(':');const actual=scryptSync(password,salt,64);const expected=Buffer.from(key,'hex');return actual.length===expected.length&&timingSafeEqual(actual,expected)}
export const configured=ownerExists
export async function ensureSetupKey(){
 if(supabaseConfigured()){if((process.env.STUDIO_SETUP_KEY?.trim().length||0)<24)throw new Error('Set STUDIO_SETUP_KEY on the server before creating the first owner.');return 'STUDIO_SETUP_KEY'}
 db();const file=path.join(studioDirectory,'setup-key');if(!await configured()&&!existsSync(file))writeFileSync(file,randomBytes(24).toString('hex'),{mode:0o600});return file
}
export async function verifySetupKey(value:string){
 const file=await ensureSetupKey();const expected=supabaseConfigured()?process.env.STUDIO_SETUP_KEY!.trim():existsSync(file)?readFileSync(file,'utf8').trim():''
 return Boolean(expected)&&timingSafeEqual(Buffer.from(hash(value)),Buffer.from(hash(expected)))
}
export async function currentUser(){
 if(supabaseConfigured()){
  const {data,error}=await(await studioAuthClient()).auth.getUser()
  const user=data.user
  return !error&&user?.email&&user.email_confirmed_at&&!user.is_anonymous&&approvedAdminEmail(user.email)?{id:user.id,email:user.email}:null
 }
 const token=(await cookies()).get(sessionCookie)?.value;if(!token)return null;const user=await sessionUser(hash(token));return user&&approvedAdminEmail(user.email)?user:null
}
export async function requireUser(){const user=await currentUser();if(!user)throw new Error('UNAUTHORIZED');return user}
export async function createSession(userId:number){const token=randomBytes(32).toString('hex');await addSession(hash(token),userId);return token}
export async function deleteSession(token:string){await removeSession(hash(token))}
export function checkOrigin(request:Request){const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)throw new Error('Invalid request origin.')}
export async function throttle(key:string){if(!await recordAttempt(key))throw new Error('Too many attempts. Try again in 15 minutes.')}
