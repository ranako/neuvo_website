import { createServerClient } from '@supabase/ssr'
import { NextResponse,type NextRequest } from 'next/server'
import { hostedAuthConfig } from './lib/studio/auth-config'

export async function middleware(request:NextRequest){
 let response=NextResponse.next({request})
 response.headers.set('Cache-Control','private, no-store')
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_PUBLISHABLE_KEY)return response
 const {url,key}=hostedAuthConfig()
 const client=createServerClient(url,key,{
  cookieOptions:{httpOnly:true,sameSite:'lax',secure:request.nextUrl.protocol==='https:',path:'/'},
  cookies:{getAll:()=>request.cookies.getAll(),setAll:(items,headers)=>{
   for(const {name,value} of items)request.cookies.set(name,value)
   response=NextResponse.next({request});response.headers.set('Cache-Control','private, no-store')
   for(const {name,value,options} of items)response.cookies.set(name,value,options)
   for(const [name,value] of Object.entries(headers))response.headers.set(name,value)
  }},
 })
 // Refresh cookies before Server Components run. Authorization still happens in requireUser.
 await client.auth.getUser()
 return response
}
export const config={matcher:['/admin/:path*','/api/studio/:path*']}
