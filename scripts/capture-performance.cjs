// Production-build evidence only. Never changes published Studio content.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.PERF_BASE||'http://localhost:3001',mode=process.env.PERF_MODE||'before',task=process.env.PERF_TASK||'metrics';
const root=path.resolve('.studio/performance',mode);fs.mkdirSync(root,{recursive:true});
const views=[{width:390,height:844},{width:820,height:1180},{width:1440,height:1000},{width:1920,height:1080}];
const primary=['/','/our-story','/why-us','/work','/contact','/services/branding'];
const slug=route=>route==='/'?'home':route.slice(1).replaceAll('/','_');
const save=(name,value)=>fs.writeFileSync(path.join(root,name),JSON.stringify(value,null,2));
async function init(context,skip=true){await context.addInitScript(skip=>{
 if(skip)sessionStorage.setItem('neuvo:intro-seen','true');
 window.__perf={lcp:null,cls:0,interactions:[],longFrames:[],supported:PerformanceObserver.supportedEntryTypes};
 for(const type of ['largest-contentful-paint','layout-shift','event','long-animation-frame']){
  if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
  try{new PerformanceObserver(list=>{for(const e of list.getEntries()){
   if(type==='largest-contentful-paint')window.__perf.lcp=e.startTime;
   if(type==='layout-shift'&&!e.hadRecentInput)window.__perf.cls+=e.value;
   if(type==='event'&&e.interactionId)window.__perf.interactions.push({name:e.name,duration:e.duration,id:e.interactionId});
   if(type==='long-animation-frame')window.__perf.longFrames.push({duration:e.duration,blocking:e.blockingDuration,scripts:e.scripts?.map(s=>({url:s.sourceURL,duration:s.duration}))});
  }}).observe({type,buffered:true,...(type==='event'?{durationThreshold:16}:{})})}catch{}
 }
},skip)}
async function inspect(page){return page.evaluate(()=>{const main=document.querySelector('main')?.cloneNode(true);main?.querySelectorAll('script,style').forEach(n=>n.remove());return{
 text:main?.textContent?.replace(/\s+/g,' ').trim(),overflow:document.documentElement.scrollWidth>innerWidth+1,
 geometry:[...document.querySelectorAll('main section,main h1,main h2')].map(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return{tag:n.tagName,class:n.className,x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height),font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,line:s.lineHeight,spacing:s.letterSpacing,color:s.color,background:s.backgroundColor}})
}})}
async function go(page,route){const r=await page.goto(base+route,{waitUntil:'load',timeout:90000});assert.equal(r.status(),200,route);await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1000)}
async function scrollTo(page,selector){const node=page.locator(selector).first();if(!await node.count())return;await node.evaluate(n=>{const y=scrollY+n.getBoundingClientRect().top;dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y}));scrollTo({top:y,behavior:'instant'})});await page.waitForTimeout(1100)}
async function visuals(browser){
 const request=await browser.newContext(),response=await request.request.get(base+'/sitemap.xml');
 let routes=[...await response.text().then(s=>s.matchAll(/<loc>([^<]+)<\/loc>/g))].map(m=>new URL(m[1]).pathname);await request.close();assert.equal(routes.length,32);if(process.env.PERF_ROUTES==='home')routes=['/'];
 const results=[],errors=[];
 for(const viewport of views){
  const context=await browser.newContext({viewport,recordVideo:{dir:path.join(root,'recordings',String(viewport.width)),size:viewport}});await init(context);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  for(const route of routes){
   await go(page,route);const row={route,width:viewport.width,...await inspect(page)};assert(!row.overflow,route+' overflow');results.push(row);
   await page.screenshot({path:path.join(root,`${viewport.width}-${slug(route)}-top.png`)});
   if(!primary.includes(route))continue;
   if(route==='/'){
    await page.locator('.v2-nav__toggle').hover();await page.locator('.v2-nav__programmes-toggle').hover();await page.waitForTimeout(500);await page.screenshot({path:path.join(root,`${viewport.width}-nav-expanded.png`)});await page.mouse.move(5,600);await page.waitForTimeout(400);
   }
   const selectors=route==='/'?['#showreel','#works','#system','#client-reviews','#footer']:
    route==='/our-story'?['.founder-story','.founder-route','.story-bring','#footer']:
    route==='/work'?['.work-gallery__intro','.works-exhibit','#footer']:
    route==='/contact'?['.contact-message','#footer']:['main section:nth-of-type(2)','#footer'];
   for(let i=0;i<selectors.length;i++){if(!await page.locator(selectors[i]).count())continue;await scrollTo(page,selectors[i]);await page.screenshot({path:path.join(root,`${viewport.width}-${slug(route)}-section-${i}.png`)});}
   await page.mouse.wheel(0,-550);await page.waitForTimeout(500);
   console.log(mode+' visual '+viewport.width+' '+route);
  }
  await context.close();save('visuals.json',{results,errors});
 }
 assert.deepEqual(errors,[]);console.log('PASS '+results.length+' public route/viewport captures and four continuous recordings.');
}
async function metrics(browser){const runs=[];
 for(const viewport of views)for(let run=0;run<3;run++){
  const context=await browser.newContext({viewport});await init(context);const page=await context.newPage();const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Performance.enable');
  const responses=new Map(),transfers=[];cdp.on('Network.responseReceived',e=>responses.set(e.requestId,{url:e.response.url,mime:e.response.mimeType,cache:e.response.fromDiskCache||false}));cdp.on('Network.loadingFinished',e=>transfers.push({...responses.get(e.requestId),bytes:e.encodedDataLength}));
  for(const visit of ['cold-returning','warm']){
   transfers.length=0;await go(page,'/');await page.waitForTimeout(4500);
   const start=await cdp.send('Performance.getMetrics');const initial=await page.evaluate(()=>({...window.__perf,resources:performance.getEntriesByType('resource').map(r=>({url:r.name,type:r.initiatorType,transfer:r.transferSize,decoded:r.decodedBodySize}))}));
   const initialTransfers=transfers.map(r=>({...r}));
   await page.locator('.v2-nav__toggle').click();await page.waitForTimeout(400);await page.locator('.v2-nav__toggle').click();await scrollTo(page,'#works');
   if(viewport.width>=900){await page.locator('.selected-work__index button').nth(1).click();await page.waitForTimeout(850)}
   const end=await cdp.send('Performance.getMetrics');const final=await page.evaluate(()=>window.__perf);
   const iframeResources=[];for(const frame of page.frames().slice(1))try{iframeResources.push({url:frame.url(),entries:await frame.evaluate(()=>performance.getEntriesByType('resource').map(r=>({url:r.name,transfer:r.transferSize,decoded:r.decodedBodySize})))})}catch{}
   const row={width:viewport.width,run,visit,initial,final,initialTransfers,transfers:transfers.map(r=>({...r})),iframeResources,metricsAtInitial:start.metrics,metricsAfterInteractions:end.metrics};runs.push(row);save('metrics.json',runs);console.log(mode+' metrics '+viewport.width+' '+run+' '+visit);
  }
  await context.close();
 }
 console.log('PASS 24 cold-returning/warm measurements. Intro is measured separately.');
}
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});
 try{const session=await browser.newBrowserCDPSession();let system;try{system=await session.send('SystemInfo.getInfo')}catch(e){system={unavailable:e.message}}save('environment.json',{base,mode,task,version:browser.version(),node:process.version,platform:process.platform,views,system,realAndroid:'Unavailable; user confirmed no phone',captured:new Date().toISOString()});if(task==='visuals')await visuals(browser);else await metrics(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
