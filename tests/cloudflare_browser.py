"""Verify the optional Turnstile form end-to-end, entirely with mocked endpoints."""
from pathlib import Path
from subprocess import check_output
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

dist = Path(__file__).resolve().parents[1] / 'dist-cloudflare'
origin = 'https://standby.example.com'
apply_path = ('/tools/website-checkup' if 'id="audit"' in
              (dist / 'tools/website-checkup.html').read_text() else '/tools/website-audit')
with sync_playwright() as p:
    browser = p.chromium.launch()
    # Run the exact DOM probe used by the remote browser, without external traffic.
    probe = check_output(['node', '--input-type=module', '-e',
                          "import {inspectView} from './worker/browser.js'; console.log(inspectView)"],
                         cwd=dist.parent, text=True)
    sample = browser.new_page(viewport={'width': 375, 'height': 820})
    toggle = '<button aria-expanded="false" aria-controls="links">選單</button>'
    nav = '<nav id="links" hidden><a href="https://example.org/contactme/">Contact Me</a></nav>'
    link = '<a href="https://example.org/contact">聯絡</a>'
    for markup, expected in [
        (toggle + nav, 'menu'),
        ('<header><button class="menu-toggle" aria-expanded="false">選單</button>' + nav + '</header>', 'menu'),
        (toggle.replace('links', 'elsewhere') + nav, 'unknown'),
        (nav, 'unknown'),
        ('<div style="height:900px"></div>' + link, 'below'),
        (toggle + nav + link, 'first'),
        ('<main>沒有入口</main>', 'unknown'),
    ]:
        sample.set_content(markup)
        assert sample.evaluate(probe)['placement'] == expected, expected
    sample.close()
    page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    sent = []
    outcome = None
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def route_request(route):
        url = urlparse(route.request.url)
        if url.hostname == 'challenges.cloudflare.com':
            route.fulfill(content_type='application/javascript', body="""
              let options;
              window.turnstile = {
                render(el, opts) {
                  options = opts;
                  if (opts.action === 'checkup') window.auditToken = () => opts.callback('audit-token');
                  window.testRender = opts;
                  window.readyToken = () => opts.callback('mock-token');
                  return 'widget';
                },
                reset() { window.testReset = (window.testReset || 0) + 1; },
                remove() {}
              };
            """)
        elif url.hostname == 'standby.example.com':
            if url.path == '/api/checkup/status':
                route.fulfill(json={'full': True, 'allowExempt': allow_exempt})
            elif url.path == '/api/checkup':
                sent.append(route.request.post_data_json)
                if 'confirm' in sent[-1]:
                    route.fulfill(status=409 if outcome else 410, json={'success': False},
                                  headers={'X-Checkup-State': outcome} if outcome else {})
                else:
                    route.fulfill(json={'success': True})
            elif url.path == '/api/send-email':
                sent.append(route.request.post_data_json)
                route.fulfill(json={'success': False}, status=503)
            else:
                path = url.path.lstrip('/') or 'index.html'
                file = dist / path
                if not file.is_file():
                    file = dist / (path + '.html')
                route.fulfill(path=file)
        else:
            route.fulfill(body='', content_type='text/css')

    page.route('**/*', route_request)
    page.goto(origin + '/about')
    page.fill('[name=nickname]', 'QA')
    page.fill('[name=reply]', 'qa@example.com')
    page.fill('[name=message]', '表單測試')
    page.locator('#letter button[type=submit]').scroll_into_view_if_needed()
    page.wait_for_function('window.testRender !== undefined')
    assert page.evaluate('window.testRender.action') == 'consultation'
    assert page.evaluate("window.testRender['response-field']") is False
    # No token: the request is not attempted.
    page.click('#letter button[type=submit]')
    expect(page.locator('#status')).to_contain_text('安全驗證尚未完成')
    assert not sent
    page.evaluate('window.readyToken()')
    page.click('#letter button[type=submit]')
    expect(page.locator('#status')).to_contain_text('內容已保留')
    assert sent == [{
        'nickname': 'QA', 'reply': 'qa@example.com', 'message': '表單測試',
        'source': '/about', 'turnstileToken': 'mock-token'
    }], sent
    assert page.evaluate('window.testReset') == 1
    expect(page.locator('[name=message]')).to_have_value('表單測試')
    # Preview hostname never enables the production analytics tags.
    assert page.evaluate('typeof window.gtag') == 'undefined'
    assert page.evaluate('typeof window.clarity') == 'undefined'
    sent.clear()
    allow_exempt = True
    page.goto(origin + '/tools/website-audit')
    audit = page.locator('form#audit')
    expect(audit.get_by_role('status').locator('p')).to_contain_text('名額已滿')
    email = audit.locator('[name=email]')
    email.fill('service+tag@i-design.app')
    expect(audit.locator('button')).to_have_count(0)
    email.fill('SERVICE@i-design.app')
    expect(audit.locator('button')).to_be_visible()
    email.fill('client@example.com')
    expect(audit.locator('button')).to_have_count(0)
    email.fill('service@i-design.app')
    audit.locator('[name=url]').fill('https://example.com')
    audit.locator('button').scroll_into_view_if_needed()
    page.wait_for_function('window.auditToken !== undefined')
    assert not sent
    page.evaluate('window.auditToken()')
    audit.locator('button').click()
    expect(audit.get_by_role('status').locator('p')).to_contain_text('15 分鐘')
    assert sent == [{'email': 'service@i-design.app', 'url': 'https://example.com',
                     'turnstileToken': 'audit-token'}], sent
    allow_exempt = False
    page.reload()
    expect(audit.get_by_role('status').locator('p')).to_contain_text('名額已滿')
    expect(email).to_have_count(0)
    expect(audit.locator('button')).to_have_count(0)
    for width in (375, 1440):
        page.set_viewport_size({'width': width, 'height': 820})
        page.goto('about:blank')
        page.goto(origin + '/tools/website-audit#confirm=00000000-0000-0000-0000-000000000000')
        confirm = page.get_by_role('button', name='確認並開始巡檢')
        confirm.scroll_into_view_if_needed()
        page.wait_for_function('window.auditToken !== undefined')
        page.evaluate('window.auditToken()')
        confirm.click()
        expect(confirm).to_have_count(0)
        retry = page.get_by_role('link', name='重新申請免費巡檢')
        expect(retry).to_be_visible()
        assert retry.bounding_box()['height'] >= 44
        assert retry.get_attribute('href') == apply_path
        allow_exempt = True
        retry.click()
        expect(email).to_be_visible()
        assert page.url == origin + apply_path
    assert len(sent) == 3
    for outcome, title in [('queued','巡檢正在排隊'), ('processing','巡檢處理中'),
                           ('sent','巡檢報告已寄出'), ('used','驗證連結已使用'), ('failed','巡檢未能完成')]:
        for width in (375, 1440):
            page.set_viewport_size({'width': width, 'height': 820})
            page.goto('about:blank')
            page.goto(origin + '/tools/website-audit#confirm=00000000-0000-0000-0000-000000000000')
            confirm.scroll_into_view_if_needed()
            page.wait_for_function('window.auditToken !== undefined')
            page.evaluate('window.auditToken()')
            confirm.click()
            expect(page.get_by_role('heading', name=title)).to_be_visible()
            expect(confirm).to_have_count(0)
            if outcome == 'queued':
                expect(page.locator('#audit p')).to_contain_text('最多會自動重試兩次')
            if outcome == 'failed':
                expect(page.locator('#audit p')).to_contain_text('巡檢通知與處理建議')
            expect(retry).to_have_count(int(outcome == 'failed'))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert len(sent) == 13
    assert not errors, errors
    browser.close()
print('Cloudflare Turnstile browser smoke passed')
