import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies,headers } from 'next/headers'
import { hostedAuthConfig } from './auth-config'

// Never reuse a signed-in client across requests or use the service client for auth.
export async function studioAuthClient(){
 const {url,key}=hostedAuthConfig(),jar=await cookies(),requestHeaders=await headers()
 const secure=requestHeaders.get('x-forwarded-proto')==='https'||process.env.NODE_ENV==='production'&&!url.includes('localhost')&&requestHeaders.get('host')?.split(':')[0]!=='localhost'
 return createServerClient(url,key,{
  cookieOptions:{httpOnly:true,sameSite:'lax',secure:Boolean(secure),path:'/'},
  cookies:{getAll:()=>jar.getAll(),setAll:items=>{try{for(const {name,value,options} of items)jar.set(name,value,options)}catch{/* Server Components cannot set cookies; middleware refreshes them. */}}},
 })
}
