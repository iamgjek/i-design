"""Check every prerendered route, including 404, on mobile and desktop Chrome."""
import os
import re
import traceback
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
OUT = ROOT / 'test-results' / 'design'
ORIGIN = 'https://localhost/'
PAGES = {('/' if file.name == 'index.html' else '/' + file.relative_to(DIST).with_suffix('').as_posix()): file
         for file in sorted(DIST.rglob('*.html'))}


def serve(route):
    if not route.request.url.startswith(ORIGIN):
        return route.fulfill(body='', content_type='text/css')
    path = urlsplit(route.request.url).path
    if path == '/api/checkup/status' and route.request.method == 'GET':
        return route.fulfill(json={'full': False})
    route.fulfill(path=PAGES.get(path, DIST / path.lstrip('/')))


def check_contrast(locator):
    # Measure the rendered color, including translucent labels over solid backgrounds.
    failures = locator.evaluate_all(r"""elements => {
        // color-mix(in srgb, ...) uses 0–1 channels, unlike rgb() and rgba().
        function rgba(color) {
            const channels = color.match(/[\d.]+/g).map(Number)
            if (color.startsWith('color(srgb ')) {
                return channels.map((v, i) => i < 3 ? v * 255 : v)
            }
            if (!color.startsWith('rgb')) throw Error('Unsupported color: ' + color)
            return channels
        }
        const luminance = rgb => {
            const [r, g, b] = rgb.map(n => n / 255)
                .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
            return r * .2126 + g * .7152 + b * .0722 + .05
        }
        const blend = ([r, g, b, a = 1], bg) =>
            [r, g, b].map((v, i) => v * a + bg[i] * (1 - a))
        function background(el) {
            if (!el) return [255, 255, 255]
            const color = rgba(getComputedStyle(el).backgroundColor)
            return color.length === 3 ? color : blend(color, background(el.parentElement))
        }
        if (!elements.length) throw Error('Missing contrast target')
        return elements.flatMap(el => {
            const base = background(el)
            const fg = luminance(blend(rgba(getComputedStyle(el).color), base))
            const bg = luminance(base)
            const ratio = Math.max(fg, bg) / Math.min(fg, bg)
            return ratio >= 4.5 ? [] : [[el.textContent.trim(), ratio]]
        })
    }""")
    assert not failures, failures


def check_submit_keys(form):
    # Count native submissions without sending email, including when Turnstile is absent.
    form.evaluate("""el => {
        el.dataset.submits = '0'
        el.addEventListener('submit', event => {
            event.preventDefault()
            event.stopPropagation()
            el.dataset.submits++
        })
    }""")
    url = form.locator('[name=url]')
    if url.count():
        assert url.get_attribute('inputmode') == 'url'
        url.fill('https://example.com')
    email = form.locator('input[type=email]')
    expected = ['email', 'url'] if url.count() else ['message', 'nickname', 'reply']
    assert form.evaluate('el => [...new FormData(el).keys()].sort()') == expected
    email.fill('qa@example.com')
    for field in form.locator('input:not([type=hidden])').all():
        field.press('Enter')
        assert form.get_attribute('data-submits') == '0'
        assert field.evaluate("""el => el.dispatchEvent(new KeyboardEvent('keydown', {
            key: 'Enter', isComposing: true, bubbles: true, cancelable: true
        }))""")
    button = form.locator('button')
    button.press('Enter')
    assert form.get_attribute('data-submits') == '1'
    button.click()
    assert form.get_attribute('data-submits') == '2'


def check_paragraphs(page):
    # Inspect text nodes, including collapsed FAQ answers. A container's textContent
    # would incorrectly attribute its final paragraph's punctuation to the container.
    issues = page.evaluate("""() => {
      const errors = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let node; (node = walker.nextNode());) {
        const text = node.data.trim()
        const el = node.parentElement
        if (!text.endsWith('。') || el.closest('script, style, noscript, textarea')) continue
        if (!el.closest('p') || el.closest('button, label, summary'))
          errors.push(el.localName + ' ' + text.slice(-45))
      }
      for (const faq of document.querySelectorAll('details:has(> summary h3)')) {
        if (!faq.querySelector('p')?.textContent.trim()) errors.push('missing FAQ paragraph')
      }
      return errors
    }""")
    assert not issues, issues


def check_preview(page):
    preview = page.locator('#check-start a[href="/tools/website-checkup"]')
    assert preview.locator('p').inner_text() == '貼上網址，找出失效的聯絡連結。'
    assert preview.locator('p').evaluate("el => getComputedStyle(el).fontSize") == '14px'


def check_form_fields(page):
    issues = page.evaluate("""() => {
      const errors = []
      for (const field of document.querySelectorAll('[placeholder]')) {
        const hint = field.placeholder
        if (!hint.endsWith('…') || hint.length < 2 || hint.endsWith('……'))
          errors.push('invalid example ' + hint)
        if (!field.labels?.length && !field.getAttribute('aria-label'))
          errors.push('missing label ' + hint)
      }
      for (const form of document.querySelectorAll('form')) {
        for (const field of form.querySelectorAll('input, select, textarea')) {
          if (field.matches('#reply-method, #fallback')) {
            if (field.name) errors.push('UI-only field submitted ' + field.id)
          } else if (!field.name) errors.push('unnamed field in ' + form.id)
        }
      }
      const letter = document.querySelector('#letter')
      if (letter) {
        for (const selector of ['select#reply-method', 'input[name=nickname][autocomplete=name]',
             'input[name=reply][type=email]', 'input[name=website][inputmode=url]', 'textarea[name=message]']) {
          const field = letter.querySelector(selector)
          if (!field || (field.tagName !== 'SELECT' && !field.placeholder)) errors.push(selector)
        }
      }
      for (const field of document.querySelectorAll('input[type=email], input[inputmode=url], #land')) {
        const kind = field.id === 'land' ? 'off' : field.type === 'email' ? 'email' : 'url'
        if (field.getAttribute('spellcheck') !== 'false' || field.autocomplete !== kind)
          errors.push('input settings ' + (field.name || field.id))
        if (!field.placeholder || (kind === 'email' && field.placeholder !== 'you@example.com…') ||
            (kind === 'url' && field.placeholder !== 'https://example.com…'))
          errors.push('example ' + field.name)
      }
      return errors
    }""")
    assert not issues, issues


def inspect(page, path, widths):
    page.goto(ORIGIN + path[1:])
    page.evaluate("""async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode() }))
    }""")
    assert page.locator('h1').count() == 1 and page.locator('h1').is_visible()
    check_form_fields(page)
    check_paragraphs(page)
    if path == '/':
        answers = page.locator('main details:has(> summary h3) p')
        assert answers.count() == 8
        assert all(t.endswith('。') for t in answers.all_text_contents())
    if path == '/tools/website-checkup':
        preview = page.get_by_role('article', name='模擬報告')
        for label, color in [('深色', 'rgb(36, 33, 30)'), ('淺色', 'rgb(255, 253, 248)')]:
            button = preview.get_by_role('button', name=label)
            button.click()
            assert button.get_attribute('aria-pressed') == 'true'
            assert preview.locator('.panel').evaluate('el => getComputedStyle(el).backgroundColor') == color
        page.evaluate('scrollTo(0,0)')
    if path == '/website-services':
        tips = page.locator('main a > h3 + p')
        assert tips.count() == 8
        assert all(t.endswith('。') for t in tips.all_inner_texts())
    if path == '/tools/website-checklist':
        check_preview(page)
    assert page.locator('img:not([width]), img:not([height])').count() == 0, path
    if path == '/':
        page.emulate_media(reduced_motion='no-preference')
        try:
            for width in widths:
                page.set_viewport_size({'width': width, 'height': 900})
                # Keep the round control clear of the rotating text, including at 320px.
                assert page.locator('#about button[data-paused]').evaluate('''button => {
                  const badge = button.parentElement
                  const center = el => {
                    const r = el.getBoundingClientRect()
                    return [r.left + r.width / 2, r.top + r.height / 2]
                  }
                  const [x, y] = center(button), [cx, cy] = center(badge)
                  return Math.hypot(x - cx, y - cy) - button.offsetWidth / 2 >= badge.clientWidth * .45
                    && document.documentElement.scrollWidth <= innerWidth
                }'''), width
        finally:
            page.emulate_media(reduced_motion='reduce')
    levels = page.locator('h1,h2,h3,h4,h5,h6').evaluate_all("els => els.map(e => +e.tagName[1])")
    assert all(b <= a + 1 for a, b in zip(levels, levels[1:])), levels
    if path not in ('/', '/404'):
        trail = page.get_by_role('navigation', name='麵包屑')
        assert trail.count() == 1
        assert trail.evaluate("""el => {
          const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)
          const items = schema['@graph'].find(o => o['@type'] === 'BreadcrumbList').itemListElement
          const labels = [...el.querySelectorAll('a,[aria-current=page]')]
          return labels.length === items.length && labels.every((label, i) =>
            label.textContent === items[i].name &&
            (i === items.length - 1 ? label.matches('[aria-current=page]') : label.matches('a')) &&
            new URL(label.href || location.href).pathname === new URL(items[i].item).pathname)
        }""")
        if path.startswith('/tools'):
            assert trail.locator('a,[aria-current=page]').nth(1).inner_text() == '免費工具中心'
            assert trail.locator('[aria-current=page]').inner_text() == page.locator('h1').inner_text()
    for width in widths:
        page.set_viewport_size({'width': width, 'height': {390: 844, 393: 852, 402: 874, 1920: 1080}.get(width, 900)})
        problems = page.evaluate("""async width => {
          // Allow ResizeObserver and the header render to settle after a viewport change.
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
          const issues = []
          if (document.documentElement.scrollWidth > width) issues.push('page overflow')
          for (const el of document.querySelectorAll('h1,h2,h3,main .cta,main [role=radiogroup]')) {
            const r = el.getBoundingClientRect()
            if (r.width && (r.left < -1 || r.right > width + 1 || el.scrollWidth > el.clientWidth + 2))
              issues.push(el.textContent.trim().slice(0,30))
          }
          const rect = el => el.getBoundingClientRect()
          for (const ticket of document.querySelectorAll('[data-ticket]')) {
            const style = getComputedStyle(ticket)
            if (style.backgroundColor !== 'rgb(255, 191, 81)' || style.opacity !== '1')
              issues.push('ticket color ' + style.backgroundColor + ' opacity ' + style.opacity)
          }
          // Verify rendered geometry independently of the site's CSS tokens.
          const path = location.pathname
          const wide = Math.min(width * .86, 1180)
          const narrow = Math.min(wide, 880)
          function checkColumn(el, label, expected, left = (width - expected) / 2) {
            if (!el) return issues.push('missing ' + label)
            const box = rect(el)
            if (Math.abs(box.width - expected) > 1 || Math.abs(box.left - left) > 1)
              issues.push(label + ' width/left ' + box.width + '/' + box.left +
                          ' expected ' + expected + '/' + left)
          }
          const main = document.querySelector('main')
          const head = main.querySelector('[data-page-head]')
          const onFirstScreen = el => {
            const box = rect(el)
            return box.width && box.height && box.bottom + scrollY <= innerHeight
          }
          const orange = el => getComputedStyle(el).backgroundColor === 'rgb(251, 90, 38)'
          const actions = [...document.querySelectorAll('header .cta, main .cta')].filter(onFirstScreen)
          const buttons = document.querySelectorAll('header a, header button, main a, main button')
          const primary = [...buttons].filter(el => onFirstScreen(el) && orange(el))
          if (primary.length !== 1) issues.push('expected one primary CTA, got ' + primary.length)
          if (path !== '/404') {
            const header = document.querySelector('header a.cta[href="#contact"]')
            const hasAction = actions.some(el => main.contains(el))
            const expected = hasAction ? 'rgb(255, 253, 247)' : 'rgb(251, 90, 38)'
            if (!header || getComputedStyle(header).backgroundColor !== expected)
              issues.push('header CTA priority')
            const contact = document.querySelector('#contact')
            const form = contact.querySelector('#letter')
            checkColumn(contact, 'contact background', width)
            checkColumn(form.parentElement, 'contact layout', wide)
            for (const el of [contact.querySelector('small'), contact.querySelector('h2'), form]) {
              if (Math.abs(rect(el).left - (width - wide) / 2) > 1)
                issues.push('contact alignment ' + el.tagName)
            }
          }
          if (path === '/') {
            const hero = main.querySelector('.hero')
            checkColumn(hero, 'home hero', width)
            const style = getComputedStyle(hero)
            if ([style.paddingLeft, style.paddingRight].some(v => Math.abs(parseFloat(v) - width * .07) > 1))
              issues.push('home hero gutters')
          } else if (path === '/404') {
            checkColumn(main.querySelector('h1'), '404 title', width * .88)
          } else if (path === '/privacy' || path === '/terms') {
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
            checkColumn(main.firstElementChild, 'policy', Math.min(width * .88, 46 * rem))
          } else {
            checkColumn(main.firstElementChild, 'guide', wide)
            const compact = head?.dataset.pageHead === 'narrow'
            checkColumn(head, 'page head', compact ? narrow : wide, (width - wide) / 2)
            if (path === '/start') {
              const firstTitle = head.nextElementSibling.querySelector('h2')
              if (Math.abs(rect(firstTitle).top - rect(head).bottom - 40) > 1)
                issues.push('start first section gap')
              for (const section of main.firstElementChild.querySelectorAll(':scope > [data-page-head] ~ *'))
                checkColumn(section, 'start section', wide)
            }
            const reading = main.querySelector('[data-reading]')
            if (reading) checkColumn(reading, 'article body', Math.min(wide, 720))
          }
          const tool = document.querySelector('[data-page-head=tool]')
          const trail = document.querySelector('[aria-label="麵包屑"]')
          if (trail) {
            for (const link of trail.querySelectorAll('a')) {
              const box = rect(link)
              if (box.width < 44 || box.height < 44) issues.push('breadcrumb target ' + link.textContent)
            }
            if (Math.abs(rect(trail.querySelector('a')).left - rect(main.querySelector('h1')).left) > 1)
              issues.push('breadcrumb alignment')
          }
          const owner = document.querySelector('footer p a[href="/about"]')
          if (document.querySelector('footer') && (!owner || owner.offsetHeight < 44))
            issues.push('footer owner target')
          const items = {
            '/tools': ['a h3', 4],
            '/tools/website-checklist': ['#check-start h3', 8],
            '/tools/website-checkup': ['ol li h3', 6],
          }[path]
          if (items) {
            const titles = tool.nextElementSibling.querySelectorAll(items[0])
            if (titles.length !== items[1]) issues.push('tool item count ' + titles.length)
            for (const title of titles) {
              const style = getComputedStyle(title)
              if (style.fontSize !== '20px' || style.fontWeight !== '600')
                issues.push('tool item ' + title.textContent + ' ' + style.fontSize + '/' + style.fontWeight)
            }
          }
          if (path === '/tools/website-checklist/sample' && Math.abs(
              parseFloat(getComputedStyle(main.querySelector('h2')).fontSize) -
              Math.min(32, Math.max(24, width * .02))) > .1) issues.push('sample report title')
          if (path === '/tools/website-audit') {
            const notes = document.querySelectorAll('#audit > div:not([role=status]) > p')
            if (notes.length !== 2) issues.push('audit note count ' + notes.length)
            for (const note of notes) {
              const style = getComputedStyle(note)
              if (style.fontSize !== '14px' || Math.abs(parseFloat(style.lineHeight) - 23.8) > .1)
                issues.push('audit caption ' + style.fontSize + '/' + style.lineHeight)
            }
          }
          const auditTitle = document.querySelector('#audit h2')
          if (auditTitle && Math.abs(parseFloat(getComputedStyle(auditTitle).fontSize) -
              Math.min(32, Math.max(24, width * .02))) > .1) issues.push('audit heading size')
          if (tool) {
            const panel = tool.nextElementSibling
            const faq = panel.nextElementSibling
            const heading = tool.querySelector('h1')
            const mascot = rect(tool.querySelector('img'))
            const eyebrow = rect(tool.querySelector('small'))
            checkColumn(panel, 'tool panel', path === '/tools/website-checkup' ? wide : narrow)
            if (Math.abs(rect(panel).top - rect(tool).bottom - 40) > 1)
              issues.push('tool panel geometry')
            if (Math.abs(parseFloat(getComputedStyle(heading).fontSize) -
                Math.min(64, Math.max(36, width * .0333))) > .1) issues.push('tool title size')
            if (mascot.left < eyebrow.right - 1 && mascot.bottom > eyebrow.top && mascot.top < eyebrow.bottom)
              issues.push('mascot overlap')
            if (faq.querySelector('summary h3')) {
              const title = faq.querySelector('h2')
              const question = faq.querySelector('details')
              if (Math.abs(parseFloat(getComputedStyle(title).fontSize) -
                  Math.min(72, Math.max(28, width * .0375))) > .1) issues.push('FAQ heading size')
              if (width <= 800 ? Math.abs(rect(question).top - rect(title).bottom - 32) > 1 :
                  rect(question).left <= rect(title).right) issues.push('FAQ layout')
            }
          }
          const cover = document.querySelector('[data-page-head=cover]')
          if (cover && cover.nextElementSibling) {
            const gap = rect(cover.nextElementSibling).top - rect(cover).bottom
            const minimum = parseFloat(getComputedStyle(cover).getPropertyValue('--head-gap'))
            if (gap < minimum - 1) issues.push('cover gap ' + gap)
            const card = cover.lastElementChild
            if (rect(cover.nextElementSibling).top - rect(card).bottom < 24)
              issues.push('card too close to content')
          }
          for (const block of document.querySelectorAll('[data-section]')) {
            const title = block.querySelector(':scope > div:first-child > h2')
            const list = title?.parentElement.nextElementSibling
            if (!list || !list.matches('div:has(> a), div:has(> details)')) continue
            const gap = rect(list).top - rect(title).bottom
            if (Math.abs(gap - 32) > 1) issues.push('title gap ' + gap)
            if (!list.matches('div:has(> a)')) continue
            if ([...list.children].some(a => getComputedStyle(a).borderTopStyle !== 'solid'))
              issues.push('inconsistent link rules')
            const prev = block.previousElementSibling
            const faq = prev?.querySelector('details:last-child')
            if (faq) {
              const actual = rect(title).top - rect(faq).bottom
              const expected = parseFloat(getComputedStyle(block).paddingTop)
              if (Math.abs(actual - expected) > 1) issues.push('FAQ gap ' + actual)
              if (getComputedStyle(prev, '::after').content !== 'none') issues.push('extra rule')
            }
          }
          return issues
        }""", width)
        if width in (390, 1440, 1920):
            labels = page.locator('main small:visible, #contact > small:visible')
            numbers = page.locator('main span[aria-hidden=true]:visible').filter(has_text=re.compile(r'^\s*\d{2}\s*$'))
            check_contrast(labels.or_(numbers))
        if path in ('/about', '/insights', '/cases/ai-website-inquiry') and width in (402, 1440):
            ticket = page.locator('[data-ticket]')
            check_contrast(ticket.locator('small'))
            ticket.evaluate('el => el.scrollIntoView({block:"center"})')
            page.screenshot(path=OUT / f'{path.split("/")[-1]}-ticket-{width}.png')
            page.evaluate('scrollTo(0,0)')
        if path == '/about':
            meta = page.locator('[data-page-head] a[href="/terms"]').locator('..')
            assert meta.locator('a').evaluate_all("""links => links.length === 2 && links.every(a => {
                const r = document.createRange()
                r.selectNodeContents(a)
                return r.getClientRects().length === 1 && a.offsetHeight >= 44
            })"""), width
            if width in (402, 1440):
                page.screenshot(path=OUT / f'about-meta-{width}.png')
        if path in ('/tools/website-audit', '/tools/website-checkup'):
            form = page.locator('form#audit' if path.endswith('audit') else 'form#checkup')
            button = form.locator('button')
            assert button.count() == 1 and button.is_visible()
            assert button.evaluate('el => el.offsetHeight >= 44 && el.scrollWidth <= el.clientWidth + 1'), width
        elif path.startswith('/tools') and path != '/tools/website-checklist':
            actions = page.locator('[data-tool-actions]')
            assert actions.count() == 1 and actions.locator('.cta').count() == 1
            assert actions.locator('a,button').evaluate_all("""els => els.every(el =>
                el.offsetHeight >= 44 && el.scrollWidth <= el.clientWidth + 1)"""), width
            if path.endswith('-calculator'):
                assert actions.locator('button').evaluate_all("""els => els.length === 3 &&
                    els.every(e => e.offsetTop === els[0].offsetTop && Math.abs(e.offsetWidth - els[0].offsetWidth) <= 1)""")
            if width in (402, 1440):
                actions.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 290)')
                page.screenshot(path=OUT / f'{path.split("/")[-1]}-actions-{width}.png')
                page.evaluate('scrollTo(0,0)')
        if problems:
            yield width, problems
    if path in ('/tools/website-audit', '/tools/website-checkup'):
        check_submit_keys(page.locator('form#audit, form#checkup'))
    if path in ('/cases/ai-website-inquiry', '/tools/website-checklist'):
        if path.startswith('/cases'):
            page.locator('[data-page-head=cover]').evaluate(
                'el => scrollBy(0, el.getBoundingClientRect().bottom - 450)')
            page.screenshot(path=OUT / f'case-header-{width}.png')
        related = page.locator('[data-section]').last
        assert related.locator('h2').inner_text() in ('延伸閱讀與相關服務', '其他免費工具')
        related.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 140)')
        page.screenshot(path=OUT / f'{path.split("/")[-1]}-related-{width}.png')
        page.evaluate('scrollTo(0,0)')
    if path.startswith('/tools'):
        assert page.locator('main h2').count()
        if path != '/tools':
            reading = page.locator('[data-section]').filter(has_text='延伸閱讀與相關服務')
            if path in ('/tools/website-checkup', '/tools/website-audit'):
                target = '/tools/website-checklist' + ('/sample' if path.endswith('checkup') else '')
                assert reading.locator(f'a[href="{target}"]').count() == 1
            else:
                assert reading.locator('a').count() >= 2
            assert page.locator('[data-section]').last.locator('h2').inner_text() == '其他免費工具'
            reading.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 120)')
            page.screenshot(path=OUT / f'{path.split("/")[-1]}-links-{width}.png')
            page.evaluate('scrollTo(0,0)')
        check_contrast(page.locator('[data-page-head=tool] small'))
        if path == '/tools/website-cost-calculator':
            field = page.locator('main fieldset + div input').first
            assert field.evaluate('e => [getComputedStyle(e).height,getComputedStyle(e).borderRadius]') == ['48px','12px']
        if path == '/tools/website-checklist/sample':
            findings = page.locator('main details:has(> dl)')
            assert findings.count() == 8 and findings.first.evaluate('e=>e.open')
            findings.first.locator('summary').click()
            assert not findings.first.evaluate('e=>e.open')
            findings.first.locator('summary').click()
            page.locator('main h2').first.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 120)')
            page.screenshot(path=OUT / f'sample-results-{width}.png')
            page.evaluate('scrollTo(0,0)')
        if path == '/tools/website-checklist':
            page.get_by_role('radio').nth(1).check()
            page.locator('#check-start').evaluate('el => el.scrollIntoView()')
            page.screenshot(path=OUT / f'checklist-form-{width}.png')
            add_note = page.get_by_role('button', name='加備註')
            assert add_note.count() == 8
            for _ in range(8):
                add_note.first.click()
            notes = page.locator('#check-start input[type=text][autocomplete=off][placeholder]')
            assert notes.count() == 8
            check_form_fields(page)
            page.get_by_role('button', name='自查報告', exact=True).click()
            page.get_by_role('heading', name='你的自查報告').wait_for()
            check_preview(page)
            check_paragraphs(page)
            assert not page.get_by_role('radio').count()
            assert page.locator('#check-start details').count() == 1
            assert page.locator('#check-start [data-placement=checklist]').count() == 1
            assert page.locator('#check-start [data-placement=checklist]').evaluate(
                "el => getComputedStyle(el).position !== 'fixed'")
            assert page.locator('[data-section] a[href="#contact"]').count() == 1
            reading = page.locator('[data-section]').filter(has_text='延伸閱讀與相關服務')
            assert reading.locator('a').count() == 2
            toolbar = page.get_by_role('group', name='報告操作')
            for report_width in widths:
                page.set_viewport_size({'width': report_width, 'height': {393: 852, 402: 874}.get(report_width, 900)})
                assert page.evaluate('document.documentElement.scrollWidth') == report_width, report_width
                title = page.get_by_role('heading', name='你的自查報告')
                size = title.evaluate("e => parseFloat(getComputedStyle(e).fontSize)")
                assert abs(size - min(32, max(24, report_width * .02))) < .1, (report_width, size)
                assert toolbar.locator('button').evaluate_all("""buttons => {
                    const boxes = buttons.map(b => b.getBoundingClientRect())
                    return boxes.length === 3 && boxes.every(b => b.height >= 44 &&
                        b.top === boxes[0].top && Math.abs(b.width - boxes[0].width) < 1)
                }"""), report_width
                if report_width in (393, 402, 1440):
                    toolbar.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 190)')
                    page.screenshot(path=OUT / f'checklist-actions-{report_width}.png')
                    reading.evaluate('el => scrollBy(0, el.getBoundingClientRect().top - 140)')
                    page.screenshot(path=OUT / f'checklist-reading-{report_width}.png')
            page.locator('#check-start').evaluate('el => el.scrollIntoView()')
            page.screenshot(path=OUT / f'checklist-report-{width}.png')
            assert page.evaluate('document.documentElement.scrollWidth') == width
            page.get_by_role('button', name='自查清單').click()
            assert page.get_by_role('radio').nth(1).is_checked()
            page.evaluate('scrollTo(0,0)')
        faq = page.locator('details:has(>summary h3)').first
        if faq.count():
            question = faq.locator('summary h3')
            check_contrast(question)
            faq.locator('summary').press('Enter')
            assert faq.evaluate("e => e.open")
            check_contrast(question)
            faq.screenshot(path=OUT / f'{path.split("/")[-1]}-{width}-faq.png')
            page.evaluate('scrollTo(0,0)')
        page.screenshot(path=OUT / f'{path.split("/")[-1]}-{width}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    assert '/' in PAGES and '/tools/website-checklist' in PAGES
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
        for mobile, widths in [(True, [320, 360, 390, 402, 393]), (False, [760, 800, 801, 960, 1200, 1600, 1920, 1440])]:
            page = browser.new_page(is_mobile=mobile, has_touch=mobile, reduced_motion='reduce',
                                    viewport={'width': widths[-1], 'height': 900})
            page.route('**/*', serve)
            page.set_default_timeout(5000)
            page.on('pageerror', lambda e: errors.append((page.url, str(e))))
            for slug in PAGES:
                try:
                    for issue in inspect(page, slug, widths):
                        errors.append((slug, issue))
                except Exception:
                    errors.append((slug, widths, traceback.format_exc(limit=2)[-500:]))
            page.close()
            print(len(PAGES), 'pages at', widths, 'errors:', len(errors), flush=True)
        browser.close()
    for error in errors:
        print(error)
    assert not errors
