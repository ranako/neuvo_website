/** Local SQLite is deliberately unavailable on ephemeral function instances. */
export function studioStorageIssue():string|null {
 const [major,minor]=process.versions.node.split('.').map(Number)
 if(major<22||(major===22&&minor<13))return 'Website Studio requires Node.js 22.13 or newer. Your public website remains available with its original content.'

 const url=process.env.SUPABASE_URL?.trim(),key=(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()
 if(url||key){
  if(!url||!key)return 'Complete the server Supabase configuration: SUPABASE_URL and SUPABASE_SECRET_KEY are both required.'
  try{const parsed=new URL(url);if(!['https:','http:'].includes(parsed.protocol)||(parsed.protocol==='http:'&&!['localhost','127.0.0.1'].includes(parsed.hostname)))throw new Error()}catch{return 'SUPABASE_URL must be a valid HTTPS project URL.'}
  if(key.startsWith('sb_publishable_'))return 'Use a server secret key for Website Studio, not a publishable key.'
  return null
 }
 if(process.env.VERCEL)return 'The local Website Studio database cannot run on Vercel. Connect a hosted database and shared media storage to enable editing here. Your public website remains available with its original content.'
 return null
}
