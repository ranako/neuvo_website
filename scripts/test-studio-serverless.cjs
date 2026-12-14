const assert=require('node:assert/strict');const {spawn}=require('node:child_process');const fs=require('node:fs');const path=require('node:path');const {randomUUID}=require('node:crypto');
const base='http://localhost:3011';const probe=path.join(process.cwd(),'.studio','serverless-probe-'+randomUUID());
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3011'],{cwd:process.cwd(),env:{...process.env,SUPABASE_URL:'',SUPABASE_SECRET_KEY:'',SUPABASE_SERVICE_ROLE_KEY:'',VERCEL:'1',STUDIO_DATA_DIR:probe},stdio:['ignore','pipe','pipe'],windowsHide:true});
let output='';server.stdout.on('data',chunk=>output+=chunk);server.stderr.on('data',chunk=>output+=chunk);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 let ready=false;for(let i=0;i<60;i++){if(server.exitCode!==null)throw new Error('Probe server exited: '+output.slice(-1000));try{const response=await fetch(base);if(response.ok){ready=true;break}}catch{}await wait(500)}assert(ready,'Server should start with Vercel environment')
 const schema=fs.readFileSync('lib/studio/schema.ts','utf8');const routes=JSON.parse(schema.match(/export const siteRoutes = (\[[\s\S]*?\])/)[1].replaceAll("'",'"'))
 for(const route of routes){const response=await fetch(base+route);assert.equal(response.status,200,route+' should render without SQLite');const html=await response.text();assert(!html.includes('a server-side exception has occurred'),route+' must not show an application error')}
 const admin=await fetch(base+'/admin');assert.equal(admin.status,200);assert((await admin.text()).includes('needs storage.'),'Hosted admin explains missing persistent storage')
 for(const route of ['/api/studio/document','/api/studio/media','/api/studio/media/00000000-0000-0000-0000-000000000000'])assert.equal((await fetch(base+route)).status,503,route+' should return controlled unavailable status')
 assert.equal((await fetch(base+'/api/studio/auth',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({email:'probe@example.invalid',password:'not-a-real-password'})})).status,503)
 assert(!fs.existsSync(probe),'Vercel rendering must never create a local database directory')
 console.log(`Passed: ${routes.length} public routes, admin notice, four protected storage endpoints, and no filesystem writes under VERCEL=1.`)
})().catch(error=>{console.error(error.message);process.exitCode=1}).finally(()=>server.kill())
