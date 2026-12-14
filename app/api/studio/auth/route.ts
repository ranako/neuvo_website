import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { configured,checkOrigin,throttle,verifyPassword,verifySetupKey,passwordHash,createSession,deleteSession,sessionCookie } from '@/lib/studio/auth'
import { db } from '@/lib/studio/store'
import { studioStorageIssue } from '@/lib/studio/environment'
export const runtime='nodejs'
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  checkOrigin(request);const body=await request.json();const email=String(body.email||'').trim().toLowerCase();const password=String(body.password||'')
  if(password.length>200||email.length>180)throw new Error('Invalid credentials.')
  throttle('login:'+email)
  let user=db().prepare('SELECT id,password FROM users WHERE email=?').get(email) as {id:number;password:string}|undefined
  if(body.setup){
   if(configured()||!verifySetupKey(String(body.key||'')))throw new Error('Setup key is invalid or setup is already complete.')
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12)throw new Error('Use a valid email and a password of at least 12 characters.')
   const result=db().prepare('INSERT INTO users(email,password) VALUES(?,?)').run(email,passwordHash(password));user={id:Number(result.lastInsertRowid),password:''}
  }else if(!user||!verifyPassword(password,user.password))return NextResponse.json({error:'Email or password is incorrect.'},{status:401})
  const response=NextResponse.json({ok:true});response.cookies.set(sessionCookie,createSession(user.id),{httpOnly:true,secure:new URL(request.url).protocol==='https:',sameSite:'strict',path:'/',maxAge:28800});return response
 }catch(error){return NextResponse.json({error:(error as Error).message},{status:400})}
}
export async function DELETE(request:Request){try{checkOrigin(request);const token=(await cookies()).get(sessionCookie)?.value;if(token&&!studioStorageIssue())deleteSession(token);const response=NextResponse.json({ok:true});response.cookies.delete(sessionCookie);return response}catch{return NextResponse.json({error:'Invalid request.'},{status:403})}}
