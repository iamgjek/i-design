"""Verify the optional Turnstile form end-to-end, entirely with mocked endpoints."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

dist = Path(__file__).resolve().parents[1] / 'dist-cloudflare'
origin = 'https://standby.example.com'
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    sent = []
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
                  window.testRender = opts;
                  window.readyToken = () => opts.callback('mock-token');
                  return 'widget';
                },
                reset() { window.testReset = (window.testReset || 0) + 1; },
                remove() {}
              };
            """)
        elif url.hostname == 'standby.example.com':
            if url.path == '/api/send-email':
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
    assert not errors, errors
    browser.close()
print('Cloudflare Turnstile browser smoke passed')
