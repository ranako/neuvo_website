const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.STUDIO_PLAYWRIGHT_MODULE||'playwright');
const base=process.env.SEO_BASE||'http://localhost:3001',origin='https://neuvohaus.com';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.STUDIO_BROWSER_EXECUTABLE});
try{const context=await browser.newContext({javaScriptEnabled:false,userAgent:'Googlebot/2.1 (+http://www.google.com/bot.html)'}),page=await context.newPage();
 const sitemap=await context.request.get(base+'/sitemap.xml');assert.equal(sitemap.status(),200);
 const urls=[...await sitemap.text().then(s=>s.matchAll(/<loc>([^<]+)<\/loc>/g))].map(m=>new URL(m[1]));
 assert(urls.every(url=>url.origin===origin && !url.search && !url.hash),'Sitemap contains canonical public URLs');
 const paths=urls.map(url=>url.pathname);
 assert(paths.includes('/')&&!paths.includes('/pricing'));assert.equal(new Set(paths).size,paths.length);
 const titles=new Set(),descriptions=new Set(),report=[];
 for(const path of paths){const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:90000});assert.equal(response.status(),200,path);
  const data=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href,
   robots:[...document.querySelectorAll('meta[name=robots]')].map(n=>n.content),h1:[...document.querySelectorAll('h1')].map(n=>n.textContent),
   pricingLink:[...document.links].some(link=>new URL(link.href).pathname.replace(/\/$/,'')==='/pricing'),relatedWork:!!document.querySelector('main a[href^="/work/"]'),
   faq:[...document.querySelectorAll('main details summary')].map(n=>n.textContent.trim()),
   analytics:!!document.querySelector('#ga4-configuration, script[src*="googletagmanager"]'),
   graphs:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(n=>JSON.parse(n.textContent)['@graph']||[])}));
  assert.equal(data.h1.length,1,path+' server-rendered H1');assert(data.description?.trim());assert(!titles.has(data.title),path+' unique title');titles.add(data.title);
  assert(!descriptions.has(data.description),path+' unique description');descriptions.add(data.description);assert.equal(new URL(data.canonical).href,new URL(path,origin).href);assert(!data.robots.some(v=>v.includes('noindex')),path+' is indexable');
  assert(!data.analytics,path+' analytics is off');
  assert(!data.pricingLink,path+' has no link to the retired pricing page');
  if(path.startsWith('/services/')){assert(data.relatedWork,path+' links to a project or portfolio');assert(data.faq.length,path+' includes FAQs without JavaScript');}
  const canonical=new URL(data.canonical).href;
  const ids=new Set(data.graphs.map(n=>n['@id']));assert(ids.has(origin+'/#organization'));assert(ids.has(origin+'/#website'));assert(ids.has(canonical+'#webpage'));
  for(const entity of data.graphs){assert(entity['@type']);assert(!entity.aggregateRating&&!entity.review&&!entity.award&&!entity.address,'No fabricated business claims');if(entity['@type']==='BreadcrumbList'){entity.itemListElement.forEach((item,index)=>assert.equal(item.position,index+1));assert.equal(entity.itemListElement.at(-1).item,canonical)}if(entity['@type']==='Service')assert.equal(entity.provider['@id'],origin+'/#organization')}
  report.push({path,title:data.title,serverH1:data.h1[0],types:data.graphs.map(n=>n['@type'])});console.log('PASS no-JS '+path)
 }
 for(const agent of ['OAI-SearchBot/1.4','PerplexityBot/1.0','bingbot/2.0']){const response=await context.request.get(base+'/services/branding',{headers:{'User-Agent':agent}});assert.equal(response.status(),200);const html=await response.text();assert(html.includes('application/ld+json')&&html.includes('<h1'));}
 const robots=await context.request.get(base+'/robots.txt');assert.equal(robots.status(),200);const rules=await robots.text();for(const value of ['OAI-SearchBot','PerplexityBot','Googlebot','Bingbot','Disallow: /admin','Disallow: /api/','Sitemap: '+origin+'/sitemap.xml'])assert(rules.includes(value),value);
 for(const path of ['/llms.txt','/manifest.webmanifest','/icons/neuvo-icon.png','/icons/neuvo-apple.png','/images/search/neuvo-social.png'])assert.equal((await context.request.get(base+path)).status(),200,path);
 for(const [from,to]of [['/about','/our-story'],['/privacypolicy','/privacy'],['/privacy-policy','/privacy'],['/termsandconditions','/terms'],['/terms-and-conditions','/terms']]){const r=await context.request.get(base+from,{maxRedirects:0});assert.equal(r.status(),308,from);assert.equal(new URL(r.headers().location,base).pathname,to)}
 for(const path of ['/admin','/?studio-preview=1','/api/studio/document','/hero-scene/index.html']){const r=await context.request.get(base+path);assert(r.headers()['x-robots-tag']?.includes('noindex'),path+' HTTP noindex')}
 for(const path of ['/pricing','/blog','/not-a-real-page','/work/not-a-project','/work/category/not-a-category','/services/not-a-service']){const r=await context.request.get(base+path);assert.equal(r.status(),404,path+' genuine 404');assert((await r.text()).includes('Page Dissolved'));}
 const query=await context.request.get(base+'/work/move-on?from=branding&collection=1');assert.equal(query.status(),200);assert((await query.text()).includes('href="'+origin+'/work/move-on"'));
 const cache=await context.request.get(base+'/hero-scene/ivory-bird-relief.png');assert(cache.headers()['cache-control'].includes('max-age=3600'));
 if(process.env.SEO_REPORT)fs.writeFileSync(process.env.SEO_REPORT,JSON.stringify(report,null,2));
 console.log(`PASS: ${paths.length} public routes without JavaScript, service links and FAQs, metadata, structured data, robots, sitemap, redirects, private exclusions and analytics off.`);
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
