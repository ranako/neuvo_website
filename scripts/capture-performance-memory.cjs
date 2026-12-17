const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const mode=process.env.PERF_MODE||'before',base=process.env.PERF_BASE||'http://localhost:3001',root=path.resolve('.studio/performance',mode);fs.mkdirSync(root,{recursive:true});
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});try{
 const c=await b.newContext({viewport:{width:1440,height:1000}});await c.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));const p=await c.newPage(),session=await c.newCDPSession(p);await session.send('Performance.enable');const errors=[],rows=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/');await p.waitForTimeout(1500);
 const routes=['/our-story','/why-us','/work','/contact','/'];
 for(let i=0;i<20;i++){
  const route=routes[i%routes.length];await p.locator('.v2-nav__toggle').hover();await p.locator(`.v2-nav a[href="${route}"]`).first().click();await p.waitForURL(base+(route==='/'?'/':route),{timeout:30000});await p.locator('.route-curtain').waitFor({state:'detached',timeout:30000});
  await session.send('HeapProfiler.collectGarbage');await p.waitForTimeout(150);
  const metrics=await session.send('Performance.getMetrics');const dom=await p.evaluate(()=>({frames:document.querySelectorAll('iframe[src*="hero-scene"]').length,curtains:document.querySelectorAll('.route-curtain').length,spinControls:document.querySelectorAll('.scene-spin-access').length}));
  rows.push({transition:i+1,route,heap:metrics.metrics.find(m=>m.name==='JSHeapUsedSize')?.value,dom});assert.equal(dom.curtains,0);fs.writeFileSync(path.join(root,'memory.json'),JSON.stringify({rows,errors,note:'Diagnostic forced GC after each settled navigation; includes shared renderer heaps, not GPU memory. Not a frame-timing benchmark.'},null,2));console.log(mode+' memory transition '+(i+1)+' '+route);
 }
 assert.deepEqual(errors,[]);await c.close();
}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
