import 'server-only'
import { cookies } from 'next/headers'
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { db,studioDirectory } from './store'
export const sessionCookie='neuvo-studio'
const hash=(s:string)=>createHash('sha256').update(s).digest('hex')
export function passwordHash(password:string){const salt=randomBytes(32).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex')}
export function verifyPassword(password:string,stored:string){const [salt,key]=stored.split(':');const actual=scryptSync(password,salt,64);const expected=Buffer.from(key,'hex');return actual.length===expected.length&&timingSafeEqual(actual,expected)}
export function configured(){return Boolean(db().prepare('SELECT id FROM users LIMIT 1').get())}
export function ensureSetupKey(){db();const file=path.join(studioDirectory,'setup-key');if(!configured()&&!existsSync(file))writeFileSync(file,randomBytes(24).toString('hex'),{mode:0o600});return file}
export function verifySetupKey(value:string){const file=ensureSetupKey();if(!existsSync(file))return false;const a=hash(value),b=hash(readFileSync(file,'utf8').trim());return timingSafeEqual(Buffer.from(a),Buffer.from(b))}
export async function currentUser(){const token=(await cookies()).get(sessionCookie)?.value;if(!token)return null;return db().prepare('SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>?').get(hash(token),Date.now()) as {id:number;email:string}|undefined}
export async function requireUser(){const user=await currentUser();if(!user)throw new Error('UNAUTHORIZED');return user}
export function createSession(userId:number){const token=randomBytes(32).toString('hex');db().prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());db().prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash(token),userId,Date.now()+8*60*60*1000);return token}
export function deleteSession(token:string){db().prepare('DELETE FROM sessions WHERE token=?').run(hash(token))}
export function checkOrigin(request:Request){const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)throw new Error('Invalid request origin.')}
export function throttle(key:string){const database=db();const now=Date.now();const row=database.prepare('SELECT count,until FROM attempts WHERE key=?').get(key) as {count:number;until:number}|undefined;if(row&&row.until>now&&row.count>=10)throw new Error('Too many attempts. Try again in 15 minutes.');database.prepare('INSERT INTO attempts VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET count=?,until=?').run(key,1,now+900000,row&&row.until>now?row.count+1:1,row&&row.until>now?row.until:now+900000)}
