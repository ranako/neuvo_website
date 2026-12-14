import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { configured,checkOrigin,throttle,verifyPassword,verifySetupKey,passwordHash,createSession,deleteSession,sessionCookie } from '@/lib/studio/auth'
import { findOwner,addOwner } from '@/lib/studio/identity-store'
import { studioStorageIssue } from '@/lib/studio/environment'
import { approvedAdminEmail } from '@/lib/studio/admin-access'
import { supabaseConfigured } from '@/lib/studio/supabase'
import { studioAuthClient } from '@/lib/studio/supabase-auth'
export const runtime='nodejs'
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  checkOrigin(request);const body=await request.json();const email=String(body.email||'').trim().toLowerCase();const password=String(body.password||'')
  if(password.length>200||email.length>180)throw new Error('Invalid credentials.')
  await throttle('login:'+email)
  if(!approvedAdminEmail(email))return NextResponse.json({error:'Email or password is incorrect.'},{status:401})
  if(supabaseConfigured()){
   if(body.setup)return NextResponse.json({error:'Create or invite approved users through Supabase Authentication.'},{status:403})
   const auth=await studioAuthClient()
   const {data,error}=await auth.auth.signInWithPassword({email,password})
   if(error||!data.user?.email_confirmed_at||!data.user.email||data.user.is_anonymous||!approvedAdminEmail(data.user.email)){
    if(data.session)await auth.auth.signOut({scope:'local'})
    return NextResponse.json({error:'Email or password is incorrect.'},{status:401})
   }
   const response=NextResponse.json({ok:true});response.cookies.delete(sessionCookie);return response
  }
  let user=await findOwner(email)
  if(body.setup){
   if(await configured()||!await verifySetupKey(String(body.key||'')))throw new Error('Setup key is invalid or setup is already complete.')
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12)throw new Error('Use a valid email and a password of at least 12 characters.')
   user={id:await addOwner(email,passwordHash(password)),password:''}
  }else if(!user||!verifyPassword(password,user.password))return NextResponse.json({error:'Email or password is incorrect.'},{status:401})
  const response=NextResponse.json({ok:true});response.cookies.set(sessionCookie,await createSession(user.id),{httpOnly:true,secure:new URL(request.url).protocol==='https:',sameSite:'strict',path:'/',maxAge:28800});return response
 }catch(error){return NextResponse.json({error:(error as Error).message},{status:400})}
}
export async function DELETE(request:Request){try{checkOrigin(request);if(supabaseConfigured())await(await studioAuthClient()).auth.signOut({scope:'local'});else{const token=(await cookies()).get(sessionCookie)?.value;if(token&&!studioStorageIssue())await deleteSession(token)}const response=NextResponse.json({ok:true});response.cookies.delete(sessionCookie);return response}catch{return NextResponse.json({error:'Invalid request.'},{status:403})}}
