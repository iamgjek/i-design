"""Run after npm run render with a mock VITE_CLOUDFLARE_TURNSTILE_SITE_KEY.
All URLs are intercepted. No emails, analytics or real applications leave this test.
"""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

dist = Path.cwd() / 'dist'
origin = 'https://www.i-design.app'
preview = '/tools/website-checkup'
audit = '/tools/website-audit'
live = 'id="audit"' in (dist / 'tools/website-checkup.html').read_text()
token = '00000000-0000-0000-0000-000000000000'
result = 200


def intercept(route):
    u = urlparse(route.request.url)
    if u.hostname == 'challenges.cloudflare.com':
        route.fulfill(content_type='application/javascript', body="""
        window.turnstile = {render(el,opts){opts.callback('mock');window.ready=true;return 'mock'},
          reset(){},remove(){}}
        """)
    elif u.hostname != 'www.i-design.app':
        route.fulfill(content_type='application/javascript', body='')
    elif u.path == '/api/checkup/status':
        route.fulfill(json={'full': False})
    elif u.path.startswith('/api/'):
        route.fulfill(json={'success': result == 200}, status=result)
    else:
        path = dist / (u.path.lstrip('/') or 'index.html')
        route.fulfill(path=path if path.is_file() else path.with_suffix('.html'))


def check(*expected):
    rows = page.evaluate("Array.from(window.dataLayer || [], row => Array.from(row))")
    for private in [token, 'example.org', 'test@example.com', '#confirm=']:
        assert private not in str(rows), rows
    events = [r for r in rows if r[0] == 'event' and r[1].startswith('checkup_')]
    assert [r[1] for r in events] == list(expected), events
    for row in events:
        assert row[2]['checkup_phase'] == phase, row
    return rows


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(5500)
    page.route('**/*', intercept)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin + '/tools/website-checklist')
    page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_view')")
    for radio in page.get_by_role('radio', name='正常').all():
        radio.click()
    page.get_by_role('button', name='查看自查報告').click()
    page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_report_view' && e[2].report_stage==='complete')")
    page.locator('[data-placement=checklist]').first.click()
    sequence = page.evaluate("dataLayer.filter(e=>e[0]==='event').map(e=>e[1])")
    steps = ['website_check_view', 'website_check_start', 'website_check_finish',
             'website_check_report_view', 'website_check_share']
    assert [e for e in sequence if e in steps] == steps, sequence
    if not live:
        phase = 'prelaunch'
        page.goto(origin + preview)
        page.locator('#checkup [name=reply]').fill('test@example.com')
        page.wait_for_function('window.ready')
        page.locator('#checkup button').click()
        expect(page.locator('#checkup [role=status]')).to_contain_text('已收到登記')
        check('checkup_prelaunch_view', 'checkup_signup_start', 'checkup_signup')

    phase = 'live'
    path = preview if live else audit
    page.goto(origin + path)
    page.locator('#audit [name=url]').fill('https://example.org')
    page.locator('#audit [name=email]').fill('test@example.com')
    page.wait_for_function('window.ready')
    page.locator('#audit button').click()
    expect(page.locator('#audit [role=status]')).to_contain_text('15 分鐘')
    check('checkup_live_view', 'checkup_apply_start', 'checkup_verification_sent')

    for result in (200, 409, 410):
        page.goto('about:blank')
        page.goto(origin + (audit if result == 409 else path) + '#confirm=' + token)
        page.wait_for_function('window.ready')
        assert '#' not in page.url
        assert page.evaluate('typeof window.clarity') == 'undefined'
        rows = check()
        assert len([r for r in rows if r[0] == 'config']) == 1
        assert rows[1][2]['send_page_view'] is False
        assert rows[1][2]['page_location'] == page.url
        page.get_by_role('button', name='確認並開始巡檢').click()
        expect(page.locator('#audit button')).to_have_count(0)
        if result == 200:
            check('checkup_queued')
        elif result == 409:
            check()
        else:
            check('checkup_error')
    result = 200
    page.goto(origin + '/?from=checkup#contact')
    page.fill('#letter [name=nickname]', 'QA')
    page.fill('#letter [name=reply]', 'test@example.com')
    page.fill('#letter [name=message]', '詢問測試')
    page.wait_for_function('window.ready')
    page.click('#letter button[type=submit]')
    expect(page.locator('#status')).to_contain_text('諮詢已送出')
    rows = check('checkup_consult_click', 'checkup_consult_submit')
    assert sum(r[1] == 'generate_lead' for r in rows) == 1
    assert not errors, errors
    browser.close()
    print('GA4 smoke passed', 'live' if live else 'prelaunch')
