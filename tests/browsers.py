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

# Temporary PR comparison. Keep real analytics traffic off.
def diagnose(browser, variant):
    page = browser.new_page(viewport={'width':412,'height':823},is_mobile=True,device_scale_factor=1.75,has_touch=True)
    cdp=page.context.new_cdp_session(page)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate":4})
    cdp.send('Network.enable')
    cdp.send('Network.emulateNetworkConditions',dict(offline=False,latency=150,downloadThroughput=200000,uploadThroughput=90000))
    def intercept(route):
        url=route.request.url
        if url.startswith(ORIGIN):
            if variant=='live':
                return route.continue_()
            if url==ORIGIN and variant=='system':
                import re
                html=re.sub('<link[^>]*fonts[.]googleapis[.]com/css2[^>]*>', '',(DIST/'index.html').read_text())
                return route.fulfill(body=html,content_type='text/html')
            return serve_page(route)
        if url.startswith(('https://fonts.googleapis.com/','https://fonts.gstatic.com/')):
            return route.continue_()
        return route.abort()
    page.route('**/*',intercept)
    page.add_init_script("""
    window.shifts=[]
    new PerformanceObserver(list=>{for(const x of list.getEntries())if(!x.hadRecentInput)
    shifts.push([Math.round(x.startTime),x.value,x.sources.map(s=>[s.node?.tagName,s.node?.id,Math.round(s.previousRect.y),Math.round(s.currentRect.y)])])}).observe({type:'layout-shift',buffered:true})
    """)
    try:
        response=page.goto(ORIGIN,wait_until='domcontentloaded',timeout=30000)
        page.wait_for_timeout(10000)
        print('CLS probe',variant,response.status,page.evaluate("""()=>({shifts, fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family),hero:document.querySelector('h1')?.offsetHeight})"""),flush=True)
    finally:
        page.close()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for variant in ['live','local','system']:
        diagnose(browser,variant)
    browser.close()
