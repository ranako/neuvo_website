// Opt-in browser regression test for the signed-in Studio, not just its login.
// Requires Playwright (or STUDIO_PLAYWRIGHT_MODULE), a local build and Supabase.
require('@next/env').loadEnvConfig(process.cwd());
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{randomUUID,randomBytes}=require('node:crypto');
const {createClient}=require('@supabase/supabase-js');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
if(process.env.STUDIO_LIVE_AUTH_TEST!=='1')throw Error('Set STUDIO_LIVE_AUTH_TEST=1 to use disposable Supabase Auth test accounts.');
const base='http://localhost:3010',tag=randomUUID(),email=`studio-preview-${tag}@example.com`,password=randomBytes(30).toString('hex');
const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
let userId,server,browser;
(async()=>{
 const made=await client.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{studio_preview_test:tag}});
 if(made.error)throw made.error;userId=made.data.user.id;
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3010'],{windowsHide:true,env:{...process.env,STUDIO_ADMIN_EMAILS:email},stdio:'ignore'});
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+'/admin')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250))}assert(ready,'Isolated test server should start');
 browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER_EXECUTABLE?{executablePath:process.env.STUDIO_BROWSER_EXECUTABLE}:{}),args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',error=>errors.push(error.stack||error.message));
 // This regression test must never save or publish actual website content.
 await page.route('**/api/studio/document',route=>route.request().method()==='POST'?route.abort():route.continue());
 await page.goto(base+'/admin');await page.getByLabel('Email address',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.getByRole('heading',{name:'Make it yours.',exact:true}).waitFor();
 await page.frameLocator('iframe[title="Website draft preview"]').locator('[data-studio-id]').first().waitFor();
 const choose=async route=>{
  await page.getByRole('combobox',{name:'Preview page',exact:true}).selectOption(route);
  await page.waitForFunction(path=>{const frame=document.querySelector('iframe[title="Website draft preview"]');return frame?.contentWindow?.location.pathname===path&&frame.contentDocument?.readyState!=='loading'},route);
  await page.waitForTimeout(400);assert.equal(errors.length,0,errors.join('\n'));
 };
 await choose('/our-story');
 const field=page.locator('.studio-field').filter({hasText:'Our early work lived in logos'}).getByRole('textbox');await field.waitFor();
 const before=await field.inputValue();const edit='Preview regression: words can change without replacing React-owned nodes.';
 await field.fill(edit);
 const preview=page.frameLocator('iframe[title="Website draft preview"]');
 await preview.locator('.founder-origin-copy').filter({hasText:edit}).waitFor();
 assert(await preview.locator('.founder-word').count()>10,'Word reveal spans should remain present');
 assert.equal(errors.length,0,errors.join('\n'));await field.fill(before);
 for(const route of ['/why-us','/work','/contact','/services/branding','/services/ui-ux-design','/services/web-design-development','/services/app-design-development','/services/logo-design','/services/graphic-motion-design','/our-story'])await choose(route);
 for(const name of ['Brand Studio','3D & background','Media library','Publish history']){await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(200);assert.equal(errors.length,0,errors.join('\n'))}
 page.on('dialog',dialog=>dialog.accept());await page.reload();await page.getByRole('heading',{name:'Make it yours.',exact:true}).waitFor();await choose('/our-story');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Mobile preview',exact:true}).click();await page.waitForTimeout(400);assert.equal(errors.length,0,errors.join('\n'));
 console.log('Passed authenticated Studio browser checks: preview routes, live founder text edits, all panels, reload and mobile preview. No content was saved.');
})().catch(error=>{console.error(error.stack);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close();if(server)server.kill();
 if(userId){const user=await client.auth.admin.getUserById(userId);if(user.data.user?.user_metadata.studio_preview_test===tag){const removed=await client.auth.admin.deleteUser(userId);if(removed.error){console.error('Disposable Auth user cleanup failed');process.exitCode=1}}}
});
