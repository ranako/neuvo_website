// Opt-in, disposable Auth account. Never saves/publishes the website document.
require('@next/env').loadEnvConfig(process.cwd());
const {createClient}=require('@supabase/supabase-js'),{spawn}=require('node:child_process'),{randomUUID,randomBytes}=require('node:crypto');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
if(process.env.STUDIO_LIVE_AUTH_TEST!=='1')throw Error('Opt in with STUDIO_LIVE_AUTH_TEST=1');
const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const email='studio-colors-'+randomUUID()+'@example.com',password=randomBytes(30).toString('hex'),base='http://localhost:3010';let id,server,browser;
(async()=>{try{
 const made=await client.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{studio_color_test:true}});if(made.error)throw made.error;id=made.data.user.id;
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3010'],{windowsHide:true,env:{...process.env,STUDIO_ADMIN_EMAILS:email},stdio:'ignore'});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/admin')).ok)break}catch{}await new Promise(r=>setTimeout(r,300))}
 browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.stack||e.message));
 await page.addInitScript(()=>{sessionStorage.setItem('neuvo:intro-seen','true');window.__paintRoles={};addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='studio-paint-roles')window.__paintRoles[e.data.route]=e.data.roles})});
 await page.route('**/api/studio/document',route=>route.request().method()==='POST'?route.abort():route.continue());
 await page.goto(base+'/admin');await page.getByLabel('Email address',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('heading',{name:'Page content',exact:true}).waitFor();await page.getByRole('button',{name:'Brand Studio',exact:true}).click();
 const results=[];const output=process.env.STUDIO_COLOR_ROUTES?'.impeccable/review/paint-coverage-extra.json':'.impeccable/review/paint-coverage.json';
 for(const route of (process.env.STUDIO_COLOR_ROUTES?process.env.STUDIO_COLOR_ROUTES.split(','):['/','/our-story','/why-us','/contact','/services/branding','/services/ui-ux-design','/services/web-design-development','/services/app-design-development','/services/logo-design','/services/graphic-motion-design','/work','/work/category/branding','/work/category/ui-ux-design','/work/category/web-design-development','/work/category/app-design-development','/work/category/logo-design','/work/move-on','/pricing'])){
  await page.getByLabel('Preview page',{exact:true}).selectOption(route);await page.waitForFunction(route=>window.__paintRoles[route]?.length,route,{timeout:30000});
  const roles=await page.evaluate(route=>window.__paintRoles[route],route);const frame=page.frames().find(frame=>frame.url().includes('studio-preview=1'));
  const result=await frame.evaluate(roles=>{
   const properties=['backgroundColor','backgroundImage','color','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','boxShadow','textShadow','fill','stroke'];const root=document.documentElement;
   const clean=selector=>selector.replace(/::[\w-]+(?:\([^)]*\))?/g,'').replace(/:(?:hover|active|focus-visible|focus-within|focus|visited)/g,'');
   const snapshot=node=>[null,'::before','::after'].map(pseudo=>{const style=getComputedStyle(node,pseudo);return properties.map(property=>style[property]).join('|')}).join('|');
   const tested=[];
   const freeze=document.createElement('style');freeze.textContent='*{transition:none!important}';document.head.append(freeze);
   try{for(const role of roles){
    let nodes=[];try{nodes=[...document.querySelectorAll(clean(role.selector))].slice(0,6)}catch{}if(!nodes.length)continue;
    const before=nodes.map(snapshot),previous=root.style.getPropertyValue(role.token),priority=root.style.getPropertyPriority(role.token);root.style.setProperty(role.token,'#17ab8f','important');const changed=nodes.some((node,i)=>snapshot(node)!==before[i]);if(previous)root.style.setProperty(role.token,previous,priority);else root.style.removeProperty(role.token);
    tested.push({...role,changed});
   }}finally{freeze.remove()}
   return {roles:roles.length,working:tested.filter(role=>role.changed),inactive:tested.filter(role=>!role.changed).map(role=>({label:role.label,section:role.section,selector:role.selector,property:role.property})),sections:[...new Set(tested.filter(role=>role.changed).map(role=>role.section))]};
  },roles);
  assert(result.working.length>0,'Editable colors: '+route);
  results.push({route,roles:result.roles,working:result.working.length,sections:result.sections,inactive:result.inactive});fs.writeFileSync(output,JSON.stringify(results,null,2));console.log(route+': '+result.working.length+'/'+result.roles+' active paints changed and restored; '+result.sections.length+' sections');
  if(route==='/work/category/branding'){
   const role=result.working.find(role=>role.property==='background-color'&&role.selector.includes('category-nav'))||result.working.find(role=>role.token==='--studio-project-move-on')||result.working.find(role=>/background/i.test(role.label)&&!role.selector.includes(':hover'))||result.working[0];
   await page.locator('.studio-page-colors').getByLabel('Section',{exact:true}).selectOption(role.section);
   const before=await frame.evaluate(role=>getComputedStyle(document.querySelector(role.selector)).getPropertyValue(role.property),role);
   const card=page.locator(`[data-page-color="${role.token}"]`);await card.locator('input[type=color]').fill('#17ab8f');await page.waitForTimeout(400);assert.notEqual(await frame.evaluate(role=>getComputedStyle(document.querySelector(role.selector)).getPropertyValue(role.property),role),before,'Changing the actual editor field changes the painted element');
   assert.equal(await frame.evaluate(token=>getComputedStyle(document.documentElement).getPropertyValue(token).trim(),role.token),'#17ab8f');
   await page.screenshot({path:'.impeccable/review/page-colors-category.png'});
   await card.getByRole('button',{name:'Reset '+role.label+' in '+role.section,exact:true}).click();await page.waitForTimeout(250);assert.equal(await frame.evaluate(role=>getComputedStyle(document.querySelector(role.selector)).getPropertyValue(role.property),role),before,'Reset restores the actual paint');assert.notEqual(await frame.evaluate(token=>getComputedStyle(document.documentElement).getPropertyValue(token).trim(),role.token),'#17ab8f');
   await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.impeccable/review/page-colors-mobile.png'});await page.setViewportSize({width:1440,height:1000});
  }
 }
 fs.writeFileSync(output,JSON.stringify(results,null,2));assert.deepEqual(errors,[]);console.log('PASS: all tested routes, temporary paint changes restored, real editor update/reset, mobile, zero client exceptions. No content saved or published.');
 }finally{await browser?.close();if(server)server.kill();if(id){const removed=await client.auth.admin.deleteUser(id);if(removed.error)throw removed.error}}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
