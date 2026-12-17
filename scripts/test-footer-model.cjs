const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const { chromium } = require(process.env.STUDIO_PLAYWRIGHT_MODULE || 'playwright')

async function test() {
  const browser = await chromium.launch({executablePath:process.env.STUDIO_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']})
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('console', msg=>{if(msg.type()==='error' && !msg.text().includes('404'))errors.push(msg.text().slice(0,1000))})
    fs.mkdirSync('.studio/flowers',{recursive:true})
    page.on('pageerror', e => errors.push(e.message))
    const code = ts.transpileModule(fs.readFileSync('components/layout/footerModel.ts','utf8'),{
      compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}
    }).outputText
    await page.route('**/*', route => {
      const path = new URL(route.request().url()).pathname
      if (path === '/') return route.fulfill({contentType:'text/html',body:`
        <style>body{margin:0}footer{position:relative;height:100vh;background:ivory}
        ${fs.readFileSync('components/layout/footer-garden.css','utf8')}</style>
        <script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/":"/three/"}}</script>
        <footer style="isolation:isolate"><div class="footer-garden__scene"><img alt=""></div></footer>`})
      if (path === '/model.js') return route.fulfill({contentType:'text/javascript',body:code})
      if (/^\/(models\/footer|draco)\//.test(path)) return route.fulfill({path:'public'+path})
      if (path.startsWith('/three/')) return route.fulfill({path:'node_modules'+path,contentType:'text/javascript'})
      return route.fulfill({status:404})
    })
    await page.goto('http://localhost/')
    await page.evaluate(async()=>{
      const {mountFooterModel} = await import('/model.js')
      window.ctrl = new AbortController()
      window.mount = url => mountFooterModel(document.querySelector('footer div'),url,ctrl.signal)
      await window.mount('/models/footer/footer_compressed.glb')
    })
    await page.waitForSelector('[data-rendered="15"]',{timeout:15000})
    for (const [width,height] of [[1920,1080],[1440,900],[1280,720],[820,1180],[390,844],[320,740]]) {
      await page.setViewportSize({width,height})
      await page.waitForFunction(()=>document.querySelector('canvas').width===innerWidth && document.querySelector('canvas').height===innerHeight)
      await page.screenshot({path:'.studio/flowers/'+width+'.png'})
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth && getComputedStyle(document.querySelector('img')).visibility==='hidden'),true)
    }
    const capture = () => page.screenshot()
    const before = await capture()
    await page.waitForTimeout(400)
    assert(!before.equals(await capture()),'Idle movement missing')
    await page.mouse.move(310,100)
    await page.waitForTimeout(900)
    assert(!before.equals(await capture()))
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForTimeout(200)
    const still = await capture()
    await page.mouse.move(20,500)
    assert(still.equals(await capture()))
    await page.evaluate(()=>{ctrl.abort();window.ctrl=new AbortController()})
    await assert.rejects(page.evaluate(()=>window.mount('/missing.glb')),/404/)
    assert.equal(await page.locator('canvas').count(),0)
    assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('img')).visibility),'visible')
    assert.deepEqual(errors,[])
    console.log('Passed six sizes, pointer response, reduced motion, teardown and 404 fallback')
    if (process.env.FOOTER_BASE) {
      const live = await browser.newPage({ reducedMotion:'reduce' })
      live.on('console', m=>{if(m.type()==='error') console.log('Page console',m.text().slice(0,300))})
      live.on('pageerror', e => errors.push(e.message))
      await live.addInitScript(() => sessionStorage.setItem('neuvo:intro-seen','true'))

      await live.goto(process.env.FOOTER_BASE, {waitUntil:'domcontentloaded',timeout:90000})
      const footer = live.locator('#footer')
      await footer.scrollIntoViewIfNeeded()
      await footer.locator('[data-rendered] canvas').waitFor({timeout:30000})
      for (const width of [390,820,1440]) {
        await live.setViewportSize({width,height:844})
        await footer.scrollIntoViewIfNeeded()
        await live.waitForFunction(()=>document.querySelector('#footer canvas')?.width===innerWidth)
        await live.mouse.click(5,260)
        await live.screenshot({path:'.studio/flowers/live-'+width+'.png'})
        await live.getByRole('button',{name:'Newsletter',exact:true}).click()
        await footer.locator('input').waitFor()
        await live.screenshot({path:'.studio/flowers/news-'+width+'.png'})
        await live.keyboard.press('Escape')
        await footer.locator('input').waitFor({state:'hidden'})
        assert(await live.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
      }
      await live.emulateMedia({reducedMotion:'no-preference'})
      const scroll = async bottom => {
        await live.evaluate(end=>{
          const y = end ? document.body.scrollHeight : 0
          dispatchEvent(new CustomEvent('neuvo:scroll-to-target',{detail:y}))
          scrollTo(0,y)
        },bottom)
        await live.waitForTimeout(1900)
      }
      await scroll(false)
      await scroll(true)
      await live.mouse.move(400,350,{steps:10})
      await live.waitForTimeout(500)
      await live.screenshot({path:'.studio/flowers/motion.png'})
      assert.equal(await footer.locator('[data-rendered="15"] canvas').count(),1)
      assert.deepEqual(errors,[])
      console.log('Passed Next.js footer, newsletter and Escape at desktop and mobile widths')
    }
  } finally { await browser.close() }
}
test().catch(error=>{console.error(error);process.exitCode=1})
