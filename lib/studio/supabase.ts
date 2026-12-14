import 'server-only'
import { createClient,type SupabaseClient } from '@supabase/supabase-js'

export function supabaseConfigured(){return Boolean(process.env.SUPABASE_URL?.trim()&&(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim())}
let client:SupabaseClient|undefined
export function supabase(){
 if(!supabaseConfigured())throw new Error('Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY on the server.')
 if(!client)client=createClient(process.env.SUPABASE_URL!.trim(),(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY)!.trim(),{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store',signal:init?.signal||AbortSignal.timeout(15000)})}})
 return client
}
export const mediaBucket=process.env.SUPABASE_MEDIA_BUCKET||'studio-media'
export function storageError(error:{message:string;code?:string}|null){if(error)throw new Error(error.message.includes('CONFLICT')?'CONFLICT':`Studio database: ${error.message}`)}
