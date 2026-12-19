"""Run against the static build. Intercept all mail, analytics and asset requests."""
from playwright.sync_api import sync_playwright, expect
from pages import DIST, ORIGIN, events, serve_page


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 820}, reduced_motion='reduce')
    page.set_default_timeout(7000)
    errors, sent = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', serve_page)
    page.route('**/missing/test', lambda r: r.fulfill(path=DIST / '404.html', status=404))

    def deliver(route):
        sent.append(route.request.post_data_json)
        route.fulfill(json={'ok': True, 'success': True})

    page.route('**/api/send-email', deliver)
    assert page.goto(ORIGIN + 'missing/test').status == 404
    expect(page.locator('[data-not-found] h1')).to_contain_text('懶豆')
    page.click('main a[href="/"]')
    page.wait_for_url(ORIGIN)
    cta = page.locator('[data-placement="floating"]')
    page.locator('#work').evaluate("el=>el.scrollIntoView()")
    expect(cta).to_be_hidden()
    page.locator('#about').evaluate("el=>el.scrollIntoView()")
    if width == 390:
        expect(cta).to_be_visible()
        cta.click()
        expect(page.locator('#contact')).to_be_in_viewport()
        expect(cta).to_be_hidden()
        assert any(e[1]=='click_consultation' and e[2].get('placement')=='floating' for e in events(page))
    else:
        expect(cta).to_be_hidden()
    page.click('footer a[href="/privacy"]')
    page.wait_for_url(ORIGIN + 'privacy')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='view_privacy')")
    expect(page.locator('main')).to_contain_text('六個月')
    paragraphs = page.locator('main > div:first-child h2 + p')
    assert paragraphs.count() == 5
    # Keep the final privacy paragraph clear of the dark contact section.
    for viewport, expected in [(width, 48 if width == 390 else 80), (768, 53.76)]:
        page.set_viewport_size({'width': viewport, 'height': 820})
        gap = paragraphs.last.evaluate('''el =>
            document.querySelector('#contact').getBoundingClientRect().top -
            el.getBoundingClientRect().bottom''')
        assert abs(gap - expected) < 1, (viewport, gap)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.set_viewport_size({'width': width, 'height': 820})
    assert paragraphs.evaluate_all('''items => items.every(el => {
        const style = getComputedStyle(el)
        return style.fontSize === '16px' && parseFloat(style.lineHeight) >= 26 &&
            el.clientWidth <= 736 && el.scrollWidth <= el.clientWidth
    })''')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(ORIGIN + 'ai-automation?utm_source=test')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='view_service')")
    for name, value in [('nickname','測試'), ('reply','test@example.com'), ('message','詢問文件自動化')]:
        page.fill('[name='+name+']', value)
    page.click('#letter button[type=submit]')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='generate_lead')")
    assert len(sent)==1 and sent[0]['source']=='/ai-automation'
    assert not any(v in str(events(page)) for v in ['測試','test@example.com','詢問文件自動化','utm_source'])
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    for engine in [pw.chromium, pw.firefox, pw.webkit]:
        browser = engine.launch()
        for width in [390, 1440]:
            check(browser, width)
            print(engine.name, width, 'PASS', flush=True)
        browser.close()

# Synthetic local build only. These observations are not field percentiles.
def performance_sample(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 820}, reduced_motion='reduce')
    page.route('**/*', serve_page)
    page.add_init_script("""
      window.sample = {lcpMs: null, layoutShiftSum: 0, longestEventMs: null}
      for (const type of ['largest-contentful-paint','layout-shift','event']) {
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (type === 'largest-contentful-paint') sample.lcpMs = Math.round(entry.startTime)
            if (type === 'layout-shift' && !entry.hadRecentInput) sample.layoutShiftSum += entry.value
            if (type === 'event' && entry.interactionId)
              sample.longestEventMs = Math.max(sample.longestEventMs || 0, entry.duration)
          }
        }).observe({type, buffered:true, durationThreshold:16})
      }
    """)
    for slug, selector in [('', '#forwardPose'), ('cases', '#case-list button:nth-child(2)'), ('insights/website-brief', '#example input')]:
        page.goto(ORIGIN + slug)
        page.wait_for_function("document.readyState==='complete' && document.fonts.status==='loaded'")
        page.wait_for_timeout(600)
        page.locator(selector).first.click()
        page.wait_for_timeout(500)
        print('Lab sample', width, slug or '/', page.evaluate('window.sample'), flush=True)
    page.close()

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in [390, 1440]:
        performance_sample(browser, width)
    browser.close()


def mobile_stability(browser):
    """Exercise first paint, hydration and the first bean change without clicks."""
    page = browser.new_page(viewport={'width': 412, 'height': 823}, is_mobile=True,
                            has_touch=True, device_scale_factor=1.75, reduced_motion='no-preference')
    page.route('**/*', serve_page)
    session = page.context.new_cdp_session(page)
    session.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    page.add_init_script("""
        window.shifts = []
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) shifts.push({
              time: e.startTime, score: e.value,
              nodes: e.sources.map(s => [s.node?.nodeName, s.previousRect.y, s.currentRect.y])
            })
          }
        }).observe({type: 'layout-shift', buffered: true})
    """)
    page.goto(ORIGIN)
    page.wait_for_function("document.querySelector('#poseNo')?.getAttribute('aria-label')?.includes('第 2 個')", timeout=15000)
    page.wait_for_timeout(500)
    shifts = page.evaluate('window.shifts')
    start = last = peak = window_score = 0
    for shift in shifts:
        now = shift['time']
        if not window_score or now - last >= 1000 or now - start >= 5000:
            start, window_score = now, 0
        window_score += shift['score']
        peak = max(peak, window_score)
        last = now
    print('Mobile stability', peak, shifts, flush=True)
    assert peak <= 0.1, shifts
    page.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    mobile_stability(browser)
    browser.close()
import asyncio, re
from playwright.async_api import async_playwright
from pathlib import Path

async def sample(browser, cache, mode, delay):
    page=await browser.new_page(viewport={'width':412,'height':823},is_mobile=True,has_touch=True,device_scale_factor=1.75)
    cdp=await page.context.new_cdp_session(page)
    await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    base='https://www.i-design.app/'
    async def route(r):
        url=r.request.url
        if url==base:
            html=Path('dist/index.html').read_text().replace('display=optional','display=swap')
            if mode=='defer':
                html=html.replace('document.head.appendChild(tag)',"window.addEventListener('load',()=>document.head.appendChild(tag),{once:true})").replace('display=swap','display=optional')
            return await r.fulfill(body=html,content_type='text/html')
        if url.startswith(base):
            if url.endswith('.css'):
                await asyncio.sleep(delay if 'index-' in url else delay*.6)
            return await r.fulfill(path='dist/'+url[len(base):])
        # Keep measurements out of production analytics.
        if url.startswith(('https://fonts.googleapis.com/','https://fonts.gstatic.com/')):
            return await r.continue_()
        if r.request.resource_type=='script' and url.startswith(('https://www.googletagmanager.com/gtag/js','https://www.clarity.ms/tag/','https://scripts.clarity.ms/')):
            if mode=='off' or (mode=='ga' and 'clarity.ms' in url) or (mode=='clarity' and 'googletagmanager' in url):
                return await r.abort()
            if url not in cache:
                cache[url]=await r.fetch()
            return await r.fulfill(response=cache[url])
        await r.abort()
    await page.route('**/*', route)
    await page.add_init_script("""
    window.logCLS=[]
    const log=(...v)=>logCLS.push([Math.round(performance.now()),...v])
    new PerformanceObserver(list=>{for(const e of list.getEntries()) if(!e.hadRecentInput)
    log('shift',e.value,e.sources.map(s=>[s.node?.nodeName,s.previousRect.y,s.currentRect.y]))}).observe({type:'layout-shift', buffered:true})
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.name.includes('.css')||e.name.includes('gtag/js')||e.name.includes('clarity.js'))log(e.name.split('?')[0].split('/').pop())}).observe({type:'resource',buffered:true})
    new PerformanceObserver(list=>{for(const e of list.getEntries()) log(e.name)}).observe({type:'paint',buffered:true})
    document.addEventListener('DOMContentLoaded',()=>log('ready'))
    """)
    await page.goto(base,timeout=30000)
    await page.wait_for_timeout(2000)
    print('BodyProbe',mode,delay,await page.evaluate('logCLS'),flush=True)
    await page.close()

async def run():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        for mode,delay in [('both',.5),('both',1.6),('ga',1.6),('clarity',1.6),('off',1.6),('defer',1.6)]:
            await sample(browser,{},mode,delay)
        await browser.close()
asyncio.run(run())
