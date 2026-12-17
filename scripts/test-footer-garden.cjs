// Local browser checks; never sends a subscription or contact message.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'C:/Users/ranas/AppData/Local/npm-cache/_npx/420ff84f11983ee5/node_modules/playwright');
const base=process.env.FOOTER_BASE||'http://localhost:3001',out=path.resolve('.studio/footer/verification');fs.mkdirSync(out,{recursive:true});
const views=[{width:320,height:740},{width:390,height:844},{width:820,height:1180},{width:1440,height:1000},{width:1920,height:1080},{width:844,height:390}];
async function bottom(p){await p.evaluate(()=>{dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:document.body.scrollHeight}));scrollTo(0,document.body.scrollHeight)});await p.waitForTimeout(1600);}
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE||process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1208/chrome-headless-shell-win64/chrome-headless-shell.exe',args:['--enable-unsafe-swiftshader']});const results=[];try{
 for(const viewport of views){const c=await b.newContext({viewport,recordVideo:{dir:path.join(out,'videos'),size:viewport},permissions:['clipboard-read','clipboard-write']});await c.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base,{waitUntil:'load',timeout:120000});await bottom(p);assert.equal(await p.locator('#footer').count(),1);
 assert(await p.locator('.footer-garden__email').isVisible());assert.equal(await p.locator('#footer').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(3, 3, 3)');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 await p.screenshot({path:path.join(out,viewport.width+'-footer.png')});
 const hrefs=await p.locator('footer a').evaluateAll(nodes=>nodes.map(n=>({href:n.getAttribute('href'),external:n.target==='_blank',rel:n.rel})));
 for(const link of hrefs){assert(link.href&&!['#','/blog'].includes(link.href));if(link.external)assert(link.rel.includes('noopener'));else if(link.href.startsWith('/'))assert.equal((await c.request.get(base+link.href)).status(),200,link.href)}
 await p.getByRole('button',{name:/Copy email address/}).click();await p.waitForFunction(()=>document.querySelector('.footer-garden__copy-status').textContent.includes('copied'));assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'neuvohaus@gmail.com');
 const originalHeight=await p.locator('#footer').evaluate(n=>n.offsetHeight);
 await p.getByRole('button',{name:'Newsletter',exact:true}).click();await p.locator('#footer-news-email').waitFor();await p.waitForTimeout(500);
 assert.equal(await p.locator('#footer-news-email').evaluate(n=>n===document.activeElement),true,'Input receives focus');
 await p.getByRole('button',{name:'Ok',exact:true}).click();assert.equal(await p.locator('#footer-news-email').getAttribute('aria-invalid'),'true');assert.equal(await p.locator('#footer-news-feedback').innerText(),'Invalid email format');
 await p.locator('#footer-news-email').fill('footer-test@example.com');await p.locator('#footer-news-email').press('Enter');assert.match(await p.locator('#footer-news-feedback').innerText(),/aren’t open yet/);
 const openHeight=await p.locator('#footer').evaluate(n=>n.offsetHeight);assert(Math.abs(originalHeight-openHeight)<=1,`Newsletter changed footer height ${originalHeight}->${openHeight}`);
 await p.screenshot({path:path.join(out,viewport.width+'-newsletter.png')});await p.locator('#footer-news-email').press('Escape');await p.waitForTimeout(800);assert.equal(await p.locator('.footer-garden__toggle').evaluate(n=>n===document.activeElement&&n.getAttribute('aria-expanded')==='false'),true);assert(await p.locator('.footer-garden__email').isVisible());
 // Reveal reverses without creating a second footer or scrolling dead space.
 const y=await p.evaluate(()=>scrollY);await p.evaluate(y=>dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y-650})),y);await p.waitForTimeout(500);await p.screenshot({path:path.join(out,viewport.width+'-reverse.png')});await bottom(p);
 await p.waitForTimeout(1400);assert.equal(await p.locator('#footer').getAttribute('data-reveal'),'in');assert.equal(await p.locator('.footer-garden__email-slot').evaluate(n=>getComputedStyle(n).opacity),'1','Email fully reappears after Newsletter and reverse scroll');
 const geometry=await p.locator('#footer').evaluate(n=>({height:n.offsetHeight,rect:n.getBoundingClientRect().toJSON(),main:document.querySelector('main').innerText,sections:[...document.querySelectorAll('main section')].map(e=>({class:e.className,h:e.offsetHeight,w:e.offsetWidth}))}));
 assert.deepEqual(errors,[]);results.push({viewport,errors,originalHeight,openHeight,hrefs,geometry});await c.close();console.log('PASS footer '+viewport.width);
 }
 for(const route of ['/our-story','/why-us','/work','/contact','/services/branding','/privacy','/terms']){const c=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});await c.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base+route,{waitUntil:'load',timeout:120000});await bottom(p);assert.equal(await p.locator('#footer').count(),1);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route);assert.equal(await p.locator('#footer').evaluate(n=>getComputedStyle(n).position),'relative');await p.screenshot({path:path.join(out,route.slice(1).replaceAll('/','_')+'-reduced.png')});assert.deepEqual(errors,[]);await c.close();console.log('PASS reduced '+route)}
 const c=await b.newContext();await c.addInitScript(()=>sessionStorage.setItem('neuvo:intro-seen','true'));const p=await c.newPage();await p.goto(base+'/work/move-on?from=branding');assert.equal(await p.locator('#footer').count(),0);await c.close();
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
 }finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});

