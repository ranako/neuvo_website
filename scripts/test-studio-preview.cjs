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
 page.setDefaultTimeout(20000);
 page.on('pageerror',error=>errors.push(error.stack||error.message));
 // This regression test must never save or publish actual website content.
 await page.route('**/api/studio/document',route=>route.request().method()==='POST'?route.abort():route.continue());
 await page.goto(base+'/admin');await page.getByLabel('Email address',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();
 await page.getByRole('heading',{name:'Page content',exact:true}).waitFor();
 await page.frameLocator('iframe[title="Website draft preview"]').locator('[data-studio-id]').first().waitFor();
 const choose=async route=>{
  await page.getByRole('combobox',{name:'Preview page',exact:true}).selectOption(route);
  await page.waitForFunction(path=>{const frame=document.querySelector('iframe[title="Website draft preview"]');return frame?.contentWindow?.location.pathname===path&&frame.contentDocument?.readyState!=='loading'},route);
  await page.waitForTimeout(400);assert.equal(errors.length,0,errors.join('\n'));
 };
 await page.locator('.content-section-row').filter({hasText:'Selected work'}).waitFor();
 require('node:fs').mkdirSync('.impeccable/review',{recursive:true});
 await page.waitForTimeout(1800);await page.screenshot({path:'.impeccable/review/admin-after-desktop.png',fullPage:true});
 const workRow=page.locator('.content-section-row').filter({hasText:'Selected work'});
 console.log('Checking keyboard section navigation');
 await workRow.focus();await page.keyboard.press('Enter');
 console.log('Focus after open:',await page.locator(':focus').evaluate(el=>el.outerHTML.slice(0,200)));
 await page.waitForFunction(()=>document.activeElement?.matches('.content-section-heading h2'));
 assert.equal(await page.locator(':focus').innerText(),'Selected work','Section heading receives keyboard focus');
 await page.getByRole('button',{name:'All sections',exact:true}).click();
 await page.locator('.content-section-row:focus').waitFor();
 assert((await page.locator('.content-section-row:focus').innerText()).includes('Selected work'),'Back restores section-row focus');
 console.log('Checking search and preview selection');
 const search=page.getByRole('searchbox',{name:'Find content'});await search.fill('no-such-content-xyz');
 await page.getByRole('heading',{name:'No matching content',exact:true}).waitFor();
 await page.getByRole('button',{name:'Clear search',exact:true}).first().click();
 await page.getByRole('button',{name:'Choose directly in preview',exact:true}).click();
 // Public hero type passes pointer events through to its container. Click the
 // real text coordinates so the editor's range hit-test handles selection.
 await page.frameLocator('iframe[title="Website draft preview"]').locator('.hero-v2__editorial-copy h1').click({position:{x:20,y:20},force:true});
 console.log('Focus after preview click:',await page.locator(':focus').evaluate(el=>el.outerHTML.slice(0,200)));
 await page.screenshot({path:'.impeccable/review/admin-selection-debug.png',fullPage:true});
 await page.waitForFunction(()=>document.activeElement?.tagName==='TEXTAREA',null,{timeout:15000});
 assert.equal(await page.locator(':focus').inputValue(),'Design.','Preview selection opens and focuses the correct text field');
 await page.getByRole('button',{name:'All sections',exact:true}).click();
 await page.getByRole('button',{name:/^Images & video/}).click();
 await page.locator('.content-section-row').filter({hasText:'Selected work'}).click();
 await page.screenshot({path:'.impeccable/review/admin-media-inspector.png',fullPage:true});
 await page.getByRole('button',{name:'Replace media',exact:true}).first().click();
 await page.getByRole('dialog',{name:'Choose an asset'}).waitFor();
 await page.getByRole('button',{name:'Use this asset',exact:true}).first().click();
 assert(await page.locator('.content-edited').count()>0,'Replacement is marked as edited');
 await page.getByRole('button',{name:/Restore original/}).first().click();
 await page.getByRole('button',{name:'All sections',exact:true}).click();
 await page.locator('.content-section-row').filter({hasText:'Showreel'}).click();
 await page.getByRole('button',{name:'Replace media',exact:true}).click();
 await page.getByRole('dialog',{name:'Choose an asset'}).locator('.studio-media-grid article').filter({hasText:'videos/showreel-v2.mp4'}).getByRole('button',{name:'Use this asset',exact:true}).click();
 const video=page.locator('.content-media-preview video');await video.waitFor();
 assert((await video.getAttribute('src')).startsWith('/api/studio/media/'),'Uploaded video resolves its MIME through UUID URL');
 await video.evaluate(element=>element.play());await page.waitForTimeout(350);await video.evaluate(element=>element.pause());
 await page.screenshot({path:'.impeccable/review/admin-video-inspector.png',fullPage:true});
 await page.getByRole('button',{name:/Restore original/}).click();
 await choose('/our-story');
 await page.getByRole('button',{name:/^Text/}).click();
 await page.locator('.content-section-row').filter({hasText:'Founders'}).click();
 const field=page.locator('.studio-field').filter({hasText:'Our early work lived in logos'}).getByRole('textbox');await field.waitFor();
 const before=await field.inputValue();const edit='Preview regression: words can change without replacing React-owned nodes.';
 await field.fill(edit);
 const preview=page.frameLocator('iframe[title="Website draft preview"]');
 await preview.locator('.founder-origin-copy').filter({hasText:edit}).waitFor();
 assert(await preview.locator('.founder-word').count()>10,'Word reveal spans should remain present');
 assert.equal(errors.length,0,errors.join('\n'));await field.fill(before);
 for(const route of ['/why-us','/work','/contact','/services/branding','/services/ui-ux-design','/services/web-design-development','/services/app-design-development','/services/logo-design','/services/graphic-motion-design','/our-story'])await choose(route);
 for(const name of ['Brand Studio','3D & background','Media library','Publish history']){await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(200);assert.equal(errors.length,0,errors.join('\n'))}
 page.on('dialog',dialog=>dialog.accept());await page.reload();await page.getByRole('heading',{name:'Page content',exact:true}).waitFor();await choose('/our-story');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Mobile preview',exact:true}).click();await page.waitForTimeout(400);assert.equal(errors.length,0,errors.join('\n'));
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'.impeccable/review/admin-after-mobile.png',fullPage:true});
 console.log('Passed authenticated Studio browser checks: preview routes, live founder text edits, all panels, reload and mobile preview. No content was saved.');
})().catch(error=>{console.error(error.stack);process.exitCode=1}).finally(async()=>{
 if(browser)await browser.close();if(server)server.kill();
 if(userId){const user=await client.auth.admin.getUserById(userId);if(user.data.user?.user_metadata.studio_preview_test===tag){const removed=await client.auth.admin.deleteUser(userId);if(removed.error){console.error('Disposable Auth user cleanup failed');process.exitCode=1}}}
});
