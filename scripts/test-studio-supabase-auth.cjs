// Explicit opt-in integration test. Uses disposable Auth users, sends no email,
// never edits website documents, and removes its test users on completion.
require('@next/env').loadEnvConfig(process.cwd());
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{randomUUID,randomBytes}=require('node:crypto');
const {createClient}=require('@supabase/supabase-js'),{createServerClient}=require('@supabase/ssr');
if(process.env.STUDIO_LIVE_AUTH_TEST!=='1')throw Error('Set STUDIO_LIVE_AUTH_TEST=1 to test the configured Supabase project.');
const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_PUBLISHABLE_KEY;
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const tag=randomUUID(),email=`studio-allowed-${tag}@example.com`,blocked=`studio-blocked-${tag}@example.com`,password=randomBytes(32).toString('hex');
const ids=[];let server;const base='http://localhost:3010';let checks=0;
const expect=(value,message)=>{assert(value,message);checks++};
async function post(body,cookie=''){return fetch(base+'/api/studio/auth',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)})}
const cookieHeader=values=>values.filter(c=>c.value).map(c=>`${c.name}=${c.value}`).join('; ');
(async()=>{
 for(const address of [email,blocked]){const r=await admin.auth.admin.createUser({email:address,password,email_confirm:true,user_metadata:{studio_disposable_test:tag}});if(r.error)throw r.error;ids.push(r.data.user.id)}
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3010'],{windowsHide:true,env:{...process.env,STUDIO_ADMIN_EMAILS:email},stdio:'ignore'});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/admin')).ok)break}catch{}await new Promise(r=>setTimeout(r,250));if(i===59)throw Error('Test server did not start')}
 let r=await fetch(base+'/api/studio/document');expect(r.status===401,'Anonymous draft denied');
 r=await post({email,password:'wrong-password'});expect(r.status===401,'Wrong password denied');
 r=await post({email,password});expect(r.ok,'Approved Supabase user signs in');
 const headers=r.headers.getSetCookie();expect(headers.some(c=>/HttpOnly/i.test(c)&&/SameSite=Lax/i.test(c)),'Auth cookies are HttpOnly and SameSite');
 let cookie=headers.map(c=>c.split(';')[0]).filter(c=>!c.startsWith('neuvo-studio=')).join('; ');
 r=await fetch(base+'/api/studio/document',{headers:{Cookie:cookie}});expect(r.ok,'Supabase session reads draft');
 r=await fetch(base+'/admin',{headers:{Cookie:cookie}});expect((await r.text()).includes('Publish history'),'Authenticated server render opens Studio');
 r=await fetch(base+'/api/studio/media',{headers:{Cookie:cookie}});expect(r.ok,'Supabase session reads media library');
 expect((await post({email:blocked,password})).status===401,'Unapproved user cannot sign in');
 let blockedCookies=[];const direct=createServerClient(url,key,{cookies:{getAll:()=>[],setAll:items=>{blockedCookies=items}}});
 const signed=await direct.auth.signInWithPassword({email:blocked,password});if(signed.error)throw signed.error;
 expect((await fetch(base+'/api/studio/document',{headers:{Cookie:cookieHeader(blockedCookies)}})).status===401,'Valid Supabase session for unapproved email denied');
 expect((await fetch(base+'/api/studio/document',{headers:{Cookie:'neuvo-studio=legacy-token'}})).status===401,'Legacy Studio cookie denied');
 r=await fetch(base+'/api/studio/auth',{method:'DELETE',headers:{Cookie:cookie,Origin:base}});expect(r.ok,'Supabase logout succeeds');
 expect(r.headers.getSetCookie().some(c=>/Max-Age=0/i.test(c)),'Logout clears cookies');
 console.log(`Passed ${checks} live Supabase Auth checks. No website content was changed.`);
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{
 if(server)server.kill();
 for(const id of ids){const {data,error}=await admin.auth.admin.getUserById(id);if(error){console.error('Could not inspect disposable Auth user');process.exitCode=1;continue}if(data.user.user_metadata.studio_disposable_test!==tag)continue;const removed=await admin.auth.admin.deleteUser(id);if(removed.error){console.error('Disposable Auth user cleanup failed');process.exitCode=1}}
});
