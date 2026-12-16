// Read-only browser regression for the homepage selected-work showcase.
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.env.STUDIO_TEST_URL||'http://localhost:3001';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.STUDIO_BROWSER_EXECUTABLE?{executablePath:process.env.STUDIO_BROWSER_EXECUTABLE}:{}),args:['--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('.impeccable/review',{recursive:true});
  const errors=[];
  const create=async(viewport,reducedMotion='no-preference')=>{const page=await browser.newPage({viewport,reducedMotion});page.setDefaultTimeout(20000);page.on('pageerror',error=>errors.push(error.message));await page.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.locator('#works').waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(500);return page};
  const align=async(page,fraction=0)=>{await page.locator('#works').evaluate((element,fraction)=>{const top=scrollY+element.getBoundingClientRect().top+(element.offsetHeight-innerHeight)*fraction;window.dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:top}));window.scrollTo({top,behavior:'instant'})},fraction);await page.waitForTimeout(400)};
  const page=await create({width:1440,height:1000});await align(page);
  await page.locator('#works[data-enhanced=true]').waitFor();
  assert.equal(await page.locator('.featured-project').count(),5);
  assert(await page.getByRole('button',{name:'Show Move On',exact:true}).getAttribute('aria-current'));
  const width=await page.locator('.selected-work__window').evaluate(element=>element.getBoundingClientRect().width);assert(width>1440*.85,'Artwork should fill most of the viewport width');
  await page.locator('.featured-project').first().locator('img').evaluate(image=>image.decode());
  await page.screenshot({path:'.impeccable/review/home-work-desktop.png'});
  await page.mouse.move(800,500);await page.mouse.wheel(0,160);await page.waitForTimeout(850);
  assert.equal(await page.getByRole('button',{name:'Show MedonTime',exact:true}).getAttribute('aria-current'),'true','One down gesture advances one project');
  await page.mouse.wheel(0,-160);await page.waitForTimeout(850);
  assert.equal(await page.getByRole('button',{name:'Show Move On',exact:true}).getAttribute('aria-current'),'true','Reverse scrolling returns to the prior project');
  await page.getByRole('button',{name:'Next selected project',exact:true}).focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);
  assert.equal(await page.getByRole('button',{name:'Show MedonTime',exact:true}).getAttribute('aria-current'),'true','Keyboard navigation advances immediately');
  await page.getByRole('button',{name:'Show RNKD',exact:true}).click();await page.waitForTimeout(850);
  assert(await page.getByRole('button',{name:'Next selected project',exact:true}).isDisabled());
  await page.screenshot({path:'.impeccable/review/home-work-last.png'});
  await page.mouse.move(800,500);await page.mouse.wheel(0,500);await page.waitForTimeout(1100);
  assert(await page.locator('#works').evaluate(element=>element.getBoundingClientRect().bottom<innerHeight-50),'Last project should release scrolling into the next section');
  await align(page,.5);await page.waitForTimeout(200);
  assert.equal(await page.getByRole('button',{name:'Show Beanstalk',exact:true}).getAttribute('aria-current'),'true');
  const links=await page.locator('.featured-project').evaluateAll(items=>items.map(item=>item.getAttribute('href')));
  for(const href of links)assert.equal((await page.request.get(base+href)).status(),200);
  await page.locator('.featured-project[href*="beanstalk"]').click();await page.waitForURL('**/work/beanstalk?from=home');await page.locator('.case-study h1').waitFor();
  assert.equal(await page.locator('#footer').count(),0);assert((await page.locator('.case-study__next').getAttribute('href')).includes('/work/vapor-verse?from=home'));
  await page.locator('.route-curtain').waitFor({state:'detached'});await page.locator('.case-study__back').click();await page.waitForURL('**/#works');
  await page.close();
  for(const [name,viewport,motion]of [['tablet',{width:820,height:1000},'no-preference'],['mobile',{width:390,height:844},'no-preference'],['short',{width:1200,height:550},'no-preference'],['reduced',{width:1440,height:1000},'reduce']]){
   const p=await create(viewport,motion);await align(p);
   assert.equal(await p.locator('#works').getAttribute('data-enhanced'),null,name+' should use the static gallery');
   assert.equal(await p.locator('.featured-project').evaluateAll(items=>items.filter(item=>!item.inert&&getComputedStyle(item).position==='relative').length),5);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' must not overflow horizontally');
   await p.locator('.featured-project').first().locator('img').evaluate(image=>image.decode());
   await p.screenshot({path:'.impeccable/review/home-work-'+name+'.png'});await p.close();
  }
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('Passed desktop wheel/reverse/keyboard/thumbnail navigation, boundary release, all five case-study routes, return link, tablet/mobile/short/reduced-motion layouts and console checks.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error.stack);process.exitCode=1});
