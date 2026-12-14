// Server configuration only: Studio content edits cannot grant admin access.
export function approvedAdminEmail(email:string){
 const configured=process.env.STUDIO_ADMIN_EMAILS
 // Existing installations still require a registered owner and valid password.
 if(configured===undefined)return !process.env.SUPABASE_URL
 const approved=configured.split(/[;,\n]/).map(value=>value.trim().toLowerCase()).filter(value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
 return approved.includes(email.trim().toLowerCase())
}
