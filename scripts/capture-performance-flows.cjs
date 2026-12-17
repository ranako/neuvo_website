const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const mode=process.env.PERF_MODE||'before',base=process.env.PERF_BASE||'http://localhost:3001',root=path.resolve('.studio/performance',mode,'flows');fs.mkdirSync(root,{recursive:true});
const views=[{width:390,height:844},{width:820,height:1180},{width:1440,height:1000},{width:1920,height:1080}];
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});try{
 const results=[];
 for(const viewport of views){
  const c=await b.newContext({viewport,recordVideo:{dir:path.join(root,String(viewport.width)),size:viewport}}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});const started=Date.now();await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:90000});
  await p.locator('.loading-screen').waitFor({state:'visible',timeout:15000});await p.waitForTimeout(1200);await p.screenshot({path:path.join(root,viewport.width+'-intro.png')});
  const intro=await p.locator('.loading-video').evaluate(n=>({duration:n.duration,width:n.videoWidth,height:n.videoHeight,muted:n.muted}));
  await p.locator('.loading-screen').waitFor({state:'detached',timeout:70000});await p.waitForTimeout(1200);
  const introElapsed=Date.now()-started;
  const scrollRange=await p.locator('.hero-showreel').evaluate(n=>({top:scrollY+n.getBoundingClientRect().top,distance:n.offsetHeight-innerHeight}));
  for(let step=0;step<=8;step++){await p.evaluate(y=>dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y})),scrollRange.top+scrollRange.distance*step/8);await p.waitForTimeout(420)}
  await p.waitForTimeout(1400);const reel=await p.locator('#showreel video').evaluate(n=>({time:n.currentTime,paused:n.paused,width:n.videoWidth,height:n.videoHeight,muted:n.muted}));assert(reel.time>0,'Showreel played');assert(reel.muted);await p.screenshot({path:path.join(root,viewport.width+'-showreel.png')});
  for(let step=8;step>=0;step--){await p.evaluate(y=>dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y})),scrollRange.top+scrollRange.distance*step/8);await p.waitForTimeout(250)}

  await p.locator('.v2-nav__toggle').hover();await p.locator('.v2-nav a[href="/our-story"]').click();await p.waitForURL('**/our-story',{timeout:25000});await p.locator('.route-curtain').waitFor({state:'detached',timeout:25000});await p.waitForTimeout(300);assert.equal(await p.locator('.loading-screen').count(),0);
  await p.goBack({waitUntil:'domcontentloaded'});await p.locator('.route-curtain').waitFor({state:'detached',timeout:25000});await p.waitForTimeout(300);
  await p.locator('.featured-project').first().scrollIntoViewIfNeeded();await p.waitForTimeout(800);await p.locator('.featured-project').first().click({force:true});await p.waitForURL('**/work/*?from=home',{timeout:25000});await p.locator('.project-flight').waitFor({state:'detached',timeout:25000});await p.waitForTimeout(300);assert.equal(await p.locator('footer').count(),0);
  await p.goto(base+'/contact',{waitUntil:'domcontentloaded'});await p.locator('input[name=name]').fill('Performance test — not submitted');await p.waitForTimeout(300);
  await p.goto(base+'/admin',{waitUntil:'domcontentloaded'});await p.screenshot({path:path.join(root,viewport.width+'-admin-signin.png')});const session=await c.newCDPSession(p);const perf=await session.send('Performance.getMetrics').catch(()=>({metrics:[]}));
  results.push({width:viewport.width,intro,introElapsed,reel,errors,metrics:perf.metrics});assert.deepEqual(errors,[]);await c.close();fs.writeFileSync(path.join(root,'results.json'),JSON.stringify(results,null,2));console.log(mode+' intro, route/history/project transitions and contact field '+viewport.width);
 }
}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
