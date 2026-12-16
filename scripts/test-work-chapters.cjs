// Read-only browser checks for the Works project chapters.
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.STUDIO_TEST_URL||'http://localhost:3001';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});
 const errors=[];
 const make=async(viewport,reducedMotion='no-preference',hash='')=>{
  const page=await browser.newPage({viewport,reducedMotion});page.on('pageerror',e=>errors.push(e.stack||e.message));
  await page.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));
  await page.goto(base+'/work'+hash,{waitUntil:'domcontentloaded'});await page.locator('.exhibit-scene').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(550);return page;
 };
 const align=async(page,id='branding',progress=0)=>{
  await page.locator('#'+id).evaluate((scene,progress)=>{const stage=scene.querySelector('.exhibit-stage');const sticky=getComputedStyle(stage).position==='sticky';const y=scrollY+scene.getBoundingClientRect().top-128+(sticky?(scene.offsetHeight-stage.offsetHeight)*progress:0);window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y}));window.scrollTo({top:y,behavior:'instant'})},progress);await page.waitForTimeout(600);
 };
 const x=page=>page.locator('#branding .exhibit-plates').evaluate(node=>new DOMMatrixReadOnly(getComputedStyle(node).transform).m41);
 try{
 fs.mkdirSync('.impeccable/review',{recursive:true});
 const page=await make({width:1440,height:1000});await align(page);
 assert.equal(await page.locator('.exhibit-scene').count(),5);assert.equal(await page.locator('.exhibit-plate').count(),10);
 assert.equal(await page.locator('#branding .exhibit-stage').evaluate(node=>getComputedStyle(node).position),'sticky');
 await page.locator('#branding img').first().evaluate(img=>img.decode());await page.screenshot({path:'.impeccable/review/work-projects-desktop.png'});
 assert(Math.abs(await x(page))<3);
 await align(page,'branding',.5);assert(await x(page)<-400);await page.screenshot({path:'.impeccable/review/work-projects-mid.png'});
 await align(page,'branding',1);assert.equal(await page.locator('#branding .exhibit-project-tab').last().getAttribute('aria-pressed'),'true');await page.screenshot({path:'.impeccable/review/work-projects-last.png'});
 await page.locator('#branding .exhibit-project-tab').first().focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);assert(Math.abs(await x(page))<3,'Keyboard project selection is immediate');
 await page.mouse.move(800,500);await page.mouse.wheel(0,350);await page.waitForTimeout(850);assert(await x(page)<-100,'Wheel advances the project rail');
 await page.mouse.wheel(0,-350);await page.waitForTimeout(850);assert(Math.abs(await x(page))<80,'Reverse scroll returns near the first artwork');
 await page.locator('.exhibit-nav a[href="#logo-design"]').click();await page.waitForTimeout(850);assert.equal(await page.locator('.exhibit-nav a[aria-current]').getAttribute('href'),'#logo-design');
 await align(page,'logo-design',1);await page.mouse.wheel(0,900);await page.waitForTimeout(1000);assert(await page.locator('.exhibit-close').evaluate(node=>node.getBoundingClientRect().top<innerHeight),'Final chapter releases into the CTA');
 assert(await page.locator('#footer').evaluate(node=>node.getBoundingClientRect().top<document.documentElement.scrollHeight),'Footer remains in normal flow');
 const urls=await page.locator('.exhibit-plate a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
 for(const url of [...new Set(urls)])assert.equal((await page.request.get(base+url)).status(),200,url);
 for(const id of ['branding','ui-ux-design','web-design-development','app-design-development','logo-design'])assert.equal((await page.request.get(base+'/work/category/'+id)).status(),200);
 await page.goto(base+'/work#branding-vapor-verse',{waitUntil:'domcontentloaded'});await page.waitForTimeout(1200);assert.equal(await page.locator('#branding .exhibit-project-tab').last().getAttribute('aria-pressed'),'true','Deep link opens the second project');
 // Follow the real project route and its return link.
 await page.locator('#branding .exhibit-plate').last().locator('a').focus();await page.keyboard.press('Enter');await page.waitForURL('**/work/vapor-verse?from=branding');await page.locator('.case-study').waitFor();assert.equal(await page.locator('#footer').count(),0);
 await page.locator('.route-curtain').waitFor({state:'detached'});await page.locator('.case-study__back').focus();await page.keyboard.press('Enter');await page.waitForURL('**/work#branding-vapor-verse');await page.waitForTimeout(1000);assert.equal(await page.locator('#branding .exhibit-project-tab').last().getAttribute('aria-pressed'),'true');await page.close();
 for(const [name,viewport,motion]of [['tablet',{width:820,height:1000},'no-preference'],['mobile',{width:390,height:844},'no-preference'],['short',{width:1200,height:550},'no-preference'],['reduced',{width:1440,height:1000},'reduce']]){
  const p=await make(viewport,motion);await align(p);assert.equal(await p.locator('#branding .exhibit-stage').evaluate(node=>getComputedStyle(node).position),'relative',name+' normal flow');assert.equal(await p.locator('.exhibit-plate').count(),10);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' no horizontal overflow');assert.equal(await p.locator('#branding .exhibit-art img').first().evaluate(node=>getComputedStyle(node).filter),'none');
  await p.locator('#branding img').first().evaluate(img=>img.decode());await p.screenshot({path:'.impeccable/review/work-projects-'+name+'.png'});
  await p.goto(base+'/work#branding-vapor-verse',{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);assert(await p.locator('#branding .exhibit-plate').last().evaluate(node=>Math.abs(node.getBoundingClientRect().top-128)<10),name+' project backlink');await p.close();
 }
 assert.deepEqual(errors,[]);console.log('Passed: 5 categories, 10 artworks, desktop forward/reverse scroll, keyboard controls, category navigation, all project/archive routes, detail/back links, footer flow, tablet/mobile/short/reduced-motion layouts, no overflow or browser exceptions.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack);process.exitCode=1});
