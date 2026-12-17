const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const mode=process.env.CREAM_MODE||'before',base=process.env.CREAM_BASE||'http://localhost:3001',dir='.impeccable/review/cream';
fs.mkdirSync(dir,{recursive:true});
const saved=JSON.parse(fs.readFileSync('.studio/backups/cream-before.json','utf8')).find(row=>row.id==='published').body;
const document=structuredClone(saved);
if(mode==='after'){
 const palette=require('../lib/studio/brand-palette.json');document.brand.colors={...palette,...Object.fromEntries(Object.entries(saved.brand.colors).filter(([key])=>key.startsWith('--studio-project-')))};
 document.scene.color='#DED5C6';
}
const routes=[...new Set([...fs.readFileSync('lib/studio/schema.ts','utf8').split('export const siteRoutes = ')[1].split('export function contentKey')[0].matchAll(/'([^']+)'/g)].map(m=>m[1]).concat([...fs.readFileSync('lib/works.ts','utf8').matchAll(/slug:\s*'([^']+)'/g)].map(m=>'/work/'+m[1]),['/privacy','/terms']))];
const narrow=routes.filter(path=>!path.startsWith('/work/'));
const clean=s=>s.replace(/Loading available times\.{2,3}/g,'').replace(/\s+/g,'');
function compare(results){const before=JSON.parse(fs.readFileSync(dir+'/before.json','utf8'));assert.equal(results.length,before.results.length);for(let i=0;i<results.length;i++){
 const a=before.results[i],b=results[i];assert.equal(clean(b.text),clean(a.text),'Content '+b.route+' '+b.width);
 const geometry=rows=>rows.map(({color,background,class:className,...geometry})=>geometry);assert.deepEqual(geometry(b.rects),geometry(a.rects),'Geometry/type '+b.route+' '+b.width);
}}
if(process.argv.includes('--compare-only')){const record=JSON.parse(fs.readFileSync(dir+'/after.json','utf8'));assert.deepEqual(record.errors,[]);compare(record.results);console.log('PASS: '+record.results.length+' viewport/route comparisons preserve text, geometry and typography.');process.exit(0)}
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});const results=[],errors=[];
try{const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});page.setDefaultTimeout(90000);page.on('pageerror',e=>{errors.push(e.message);console.error(page.url(),e.message)});await page.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));
 await page.goto(base+'/admin',{waitUntil:'domcontentloaded'});await page.evaluate(document=>{window.__theme=document;window.__ready='';const frame=window.document.createElement('iframe');frame.id='theme-test';frame.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:100000;border:0';window.document.body.append(frame);addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==frame.contentWindow)return;if(event.data?.type==='studio-ready')frame.contentWindow.postMessage({type:'studio-draft',document:window.__theme,selecting:false,colorPicking:false},location.origin);if(event.data?.type==='studio-paint-roles')window.__ready=event.data.route})},document);
 for(const width of [1440,820,390])for(const route of width===1440?routes:narrow){
  await page.setViewportSize({width,height:1000});await page.evaluate(route=>{window.__ready='';window.document.querySelector('#theme-test').src=route+'?studio-preview=1'},route);await page.waitForFunction(route=>window.__ready===route,route);
  const frame=page.frames().find(frame=>frame.url().includes('studio-preview=1'));await frame.evaluate(()=>window.document.fonts.ready);if(route==='/contact')await frame.locator('.cal-inline-container').waitFor({state:'attached',timeout:20000});await page.waitForTimeout(400);
  const result=await frame.evaluate(()=>{const main=window.document.querySelector('main'),copy=main.cloneNode(true);copy.querySelectorAll('style,script,.cal-inline-container,.contact-schedule__loading').forEach(n=>n.remove());return {route:location.pathname,width:innerWidth,text:copy.textContent,overflow:window.document.documentElement.scrollWidth>innerWidth+1,
   rects:[...main.querySelectorAll('section,h1,h2')].map(node=>{const r=node.getBoundingClientRect(),s=getComputedStyle(node);return {class:node.className,tag:node.tagName,x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height),family:s.fontFamily,size:s.fontSize,weight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing,color:s.color,background:s.backgroundColor}})}});
  assert(!result.overflow,route+' '+width+' horizontal overflow');results.push(result);
  if(['/','/work','/our-story','/contact','/services/branding'].includes(route))await page.screenshot({path:dir+'/'+mode+'-'+(route==='/'?'home':route.replaceAll('/','_'))+'-'+width+'.png'});
  if(width===1440&&route==='/')for(const selector of ['#works','#system','#client-reviews','#footer']){await frame.locator(selector).scrollIntoViewIfNeeded();await page.waitForTimeout(350);await page.screenshot({path:dir+'/'+mode+'-'+selector.slice(1)+'.png'})}
  console.log(mode+' '+width+' '+route);
 }
 fs.writeFileSync(dir+'/'+mode+'.json',JSON.stringify({results,errors},null,2));assert.deepEqual(errors,[]);if(mode==='after')compare(results);console.log('PASS '+mode+': '+results.length+' route/viewport checks; no overflow/client errors'+(mode==='after'?'; unchanged geometry, type and content.':'.'));
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
