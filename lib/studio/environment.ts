/** Local SQLite is deliberately unavailable on ephemeral function instances. */
export function studioStorageIssue():string|null {
 if(process.env.VERCEL)return 'The local Website Studio database cannot run on Vercel. Connect a hosted database and shared media storage to enable editing here. Your public website remains available with its original content.'
 const [major,minor]=process.versions.node.split('.').map(Number)
 if(major<22||(major===22&&minor<13))return 'Website Studio requires Node.js 22.13 or newer. Your public website remains available with its original content.'
 return null
}
