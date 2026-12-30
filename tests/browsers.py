"""Run against the static build. Intercept all mail, analytics and asset requests."""
from playwright.sync_api import sync_playwright, expect
from pages import DIST, ORIGIN, events, serve_page


def check_motion(page, touch):
    track = page.locator('.strip .track')
    expect(track).to_have_css('font-size', '16px')
    expect(track.locator('[aria-hidden]')).to_be_hidden()
    assert track.evaluate('e => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight')
    for name, selector in [('跑馬燈', '.strip .track > div'), ('徽章旋轉', '#about svg:has(#ring)')]:
        target = page.locator(selector)
        button = page.get_by_role('button', name='暫停' + name)
        expect(target.first).to_have_css('animation-name', 'none')
        page.emulate_media(reduced_motion='no-preference')
        expect(button).to_be_visible()
        box = button.bounding_box()
        assert min(box['width'], box['height']) >= 44, box
        expect(target.first).not_to_have_css('animation-name', 'none')
        expect(target.first).to_have_css('animation-play-state', 'running')
        if touch:
            button.tap()
        else:
            button.press('Space')
        resume = page.get_by_role('button', name='繼續播放' + name)
        expect(resume).to_be_visible()
        for node in target.all():
            expect(node).to_have_css('animation-play-state', 'paused')
        if touch:
            resume.tap()
        else:
            expect(resume).to_be_focused()
            resume.press('Enter')
        expect(button).to_be_visible()
        expect(target.first).to_have_css('animation-play-state', 'running')
        page.emulate_media(reduced_motion='reduce')
        expect(page.locator('button[data-paused]:visible')).to_have_count(0)
        expect(target.first).to_have_css('animation-name', 'none')


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 820}, has_touch=width == 390, reduced_motion='reduce')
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
    expect(page.locator('.hero a[href="#contact"]')).to_be_in_viewport(ratio=1)
    expect(page.locator('.hero a[href="/tools/website-checklist"]')).to_be_in_viewport(ratio=1)
    page.locator('#work').evaluate("el=>el.scrollIntoView()")
    expect(cta).to_be_hidden()
    page.locator('#about').evaluate("el=>el.scrollIntoView()")
    if width == 390:
        expect(cta).to_be_visible()
        expect(cta).to_have_attribute('href','https://line.me/R/ti/p/@421apuag')
        cta.evaluate("a=>a.addEventListener('click',e=>e.preventDefault(),{once:true})")
        cta.click()
        page.locator('#contact').evaluate("el=>el.scrollIntoView()")
        expect(page.locator('#contact')).to_be_in_viewport()
        expect(cta).to_be_hidden()
        assert any(e[1]=='line_click' and e[2].get('placement')=='floating' for e in events(page))
    else:
        expect(cta).to_be_hidden()
    # A height-only resize can push the hero action below the fold.
    page.evaluate('window.scrollTo(0, 0)')
    consultation = page.locator('header a.cta[href="#contact"]')
    expect(consultation).to_have_css('background-color', 'rgb(255, 253, 247)')
    page.set_viewport_size({'width': width, 'height': 320})
    expect(consultation).to_have_css('background-color', 'rgb(251, 90, 38)')
    page.set_viewport_size({'width': width, 'height': 820})
    expect(consultation).to_have_css('background-color', 'rgb(255, 253, 247)')
    check_motion(page, width == 390)
    page.click('footer a[href="/privacy"]')
    page.wait_for_url(ORIGIN + 'privacy')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='view_privacy')")
    expect(page.locator('main')).to_contain_text('6 個月')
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
    page.goto(ORIGIN + 'website-deployment')
    expect(page.locator('[name=issue]')).to_have_value('網站部署上線')
    page.fill('[name=nickname]', '測試')
    page.fill('[name=reply]', 'demo@example.com')
    page.fill('[name=website]', 'https://example.com/product')
    page.select_option('[name=device]',label='手機')
    page.click('#letter button[type=submit]')
    expect(page.locator('#status')).to_contain_text('諮詢已送出')
    assert sent.pop()==dict(source='/website-deployment', nickname='測試', reply='demo@example.com', website='https://example.com/product', device='手機',issue='網站部署上線', message='')
    assert 'example.com/product' not in str(events(page))
    page.goto(ORIGIN)
    page.fill('[name=nickname]', 'Lazy Bean')
    page.fill('[name=reply]', 'test@example.com')
    page.select_option('[name=issue]', label='網站部署上線')
    page.fill('[name=website]', 'www.i-design.app')
    page.select_option('[name=device]', label='兩者都有')
    # The shared key handler must not submit from a single-line field or eat newlines.
    page.locator('#letter input[name=reply]').press('Enter')
    assert not sent
    message = page.locator('#letter textarea[name=message]')
    message.fill('first')
    message.press('Enter')
    expect(message).to_have_value('first\n')
    page.fill('[name=message]', 'test' * 100)
    page.click('#letter button[type=submit]')
    expect(page.locator('#status')).to_contain_text('諮詢已送出')
    payload = sent.pop()
    assert payload['website'] == 'https://www.i-design.app'
    assert payload['message'] == 'test' * 100
    page.goto(ORIGIN + 'ai-automation?utm_source=test')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='view_service')")
    for name, value in [('nickname','測試'), ('reply','test@example.com'), ('message','詢問文件自動化')]:
        page.fill('[name='+name+']', value)
    expect(page.locator('[name=tool]')).to_be_visible()
    page.select_option('[name=tool]',label='Excel')
    page.click('#letter button[type=submit]')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='generate_lead')")
    assert sent[0]['tool']=='Excel' and sent[0]['issue']=='流程自動化' and 'website' not in sent[0]
    assert len(sent)==1 and sent[0]['source']=='/ai-automation'
    assert not any(v in str(events(page)) for v in ['測試','test@example.com','詢問文件自動化','utm_source'])
    page.goto(ORIGIN + 'tools/website-checklist')
    page.get_by_role('radio', name='正常').first.click()
    page.get_by_role('button', name='自查報告', exact=True).click()
    page.get_by_text('帶著結果免費諮詢').first.click()
    assert '1 / 8' in page.input_value('[name=checklist]')
    page.fill('[name=nickname]', '測試')
    method = page.get_by_label('希望怎麼回覆')
    expect(method).to_have_attribute('id', 'reply-method')
    method.select_option('line')
    line = page.locator('#letter [name=lineId]')
    expect(line).to_have_attribute('spellcheck', 'false')
    expect(line).to_have_attribute('autocomplete', 'off')
    assert line.get_attribute('placeholder').endswith('…')
    expect(page.locator('#letter [name=reply]')).to_have_count(0)
    method.select_option('email')
    expect(line).to_have_count(0)
    expect(page.locator('#letter [name=reply]')).to_have_attribute('spellcheck', 'false')
    method.select_option('line')
    page.fill('[name=lineId]', 'qa_9.b')
    page.click('#letter button[type=submit]')
    page.wait_for_function("window.dataLayer.some(e=>e[1]==='generate_lead')")
    assert not sent[-1]['reply'] and 'reply-method' not in sent[-1]
    assert sent[-1]['lineId']=='qa_9.b' and '1 / 8' in sent[-1]['checklist']
    assert any(e[1]=='website_check_share' and e[2]['unchecked_count']==7 for e in events(page))
    assert 'qa_9.b' not in str(events(page)) and '尚待確認' not in str(events(page))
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
    def serve_mobile(route):
        url = route.request.url
        if url.startswith(('https://www.googletagmanager.com/gtag/js', 'https://www.clarity.ms/tag/')):
            # Inspect actual script execution while preventing production analytics traffic.
            return route.fulfill(content_type='application/javascript', body="""
                window.trackerStarts.push([document.readyState, getComputedStyle(document.body).margin,
                  document.querySelector('.hero')?.offsetHeight])
            """)
        return serve_page(route)
    page.route('**/*', serve_mobile)
    session = page.context.new_cdp_session(page)
    session.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    page.add_init_script("""
        window.trackerStarts = []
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
    starts = page.evaluate('window.trackerStarts')
    print('Tracker readiness', starts, flush=True)
    assert len(starts) == 2 and all(state != 'loading' and margin == '0px' and height > 0
                                    for state, margin, height in starts), starts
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
