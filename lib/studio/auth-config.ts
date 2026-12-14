export function hostedAuthConfig(){
 const url=process.env.SUPABASE_URL?.trim(),key=process.env.SUPABASE_PUBLISHABLE_KEY?.trim()
 if(!url||!key||key.startsWith('sb_secret_'))throw new Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for Studio sign-in.')
 return {url,key}
}
