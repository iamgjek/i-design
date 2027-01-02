"""Exercise static routes with no real analytics traffic or mail."""
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / 'dist'
ORIGIN = 'https://www.i-design.app/'
ROUTES = ['start','website-services','workflow-assessment','tools','tools/website-checklist','tools/website-cost-calculator','tools/automation-time-calculator'] + ['website-deployment','website-migration','website-security', 'ai-website-rescue', 'inquiry-follow-up', 'website-care', 'cases/ai-website-inquiry', 'insights/ai-website-go-live','insights/domain-connected-site-not-opening','insights/ai-search-visibility','insights/ai-site-google', 'insights/vibe-coding-form', 'insights/traffic-no-inquiries', 'insights/form-spam', 'insights/domain-ownership'] + ['web-design', 'one-page-website', 'ai-automation',
          'custom-development', 'technical-consulting', 'pricing', 'cases/insurance-automation','cases','about','faq','cases/website-from-zero','cases/shopee2multi','cases/ai-customer-service','cases/warehouse-automation','cases/ai-risk-screening','cases/ecommerce-checkout','cases/tourism-membership','cases/land-search','cases/membership-rebuild','cases/ai-site-assistant','insights','insights/automation-checklist','insights/excel-to-system','insights/ai-customer-service','insights/website-brief','insights/line-orders','insights/form-autofill','insights/daily-excel-report','insights/repeat-questions','insights/quote-template','insights/staff-handover','insights/order-inbox','insights/website-cost','insights/domain-name','insights/website-hosting','insights/google-indexing']


def serve_page(route):
    url = route.request.url
    if not url.startswith(ORIGIN):
        route.fulfill(body='', content_type='application/javascript' if 'gtag' in url or 'clarity.ms/tag/' in url else 'text/css')
        return
    name = url[len(ORIGIN):].split('?')[0] or 'index.html'
    route.fulfill(path=DIST / (name + '.html' if name in ROUTES + ['privacy', 'tools/website-checklist/sample'] else name))


def events(page):
    return page.evaluate("""Array.from(window.dataLayer, row=>Array.from(row))
        .filter(row=>row[0]==='event')""")


def check_pages(browser):
    live = 'id="audit"' in (DIST / 'tools/website-checkup.html').read_text()
    impression = 'checkup_live_visible' if live else 'checkup_visible'
    phase = 'live' if live else 'prelaunch'
    for width in [320, 768, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        page.route('**/*', serve_page)
        for slug in ROUTES:
            page.goto(ORIGIN + slug)
            page.wait_for_function("window.dataLayer.some(row=>row[0]==='event')")
            assert page.locator('h1').count() == 1
            assert page.locator('link[rel=canonical]').get_attribute('href') == page.url
            assert page.evaluate('document.documentElement.scrollWidth') == width, (width, slug)
            page.evaluate('Promise.all(Array.from(document.images,img=>{img.loading="eager";return img.decode()}))')
            assert page.locator('nav a[aria-current]').get_attribute('href') == '/' + (slug if slug=='tools/website-checklist' else slug.split('/')[0])
            assert page.locator('main #contact small').inner_text() == 'COFFEE TIME'
            if slug=='cases/insurance-automation':
                page.get_by_role('button', name='試著改一次姓名').click()
                assert page.get_by_text('示範乙', exact=True).count() == 3
                page.get_by_role('button', name='還原示範資料').click()
                assert page.get_by_text('示範甲', exact=True).count() == 3
            if slug=='cases/website-from-zero':
                demo = page.locator('#example')
                assert 'Resend' in demo.inner_text()
                for label, result in [('只展示服務','靜態頁面'), ('查詢進度','案件資料庫'), ('接收詢問','Resend')]:
                    demo.get_by_role('button', name=label).click()
                    assert result in demo.get_by_role('status').inner_text()
                def amount(label, value):
                    demo.get_by_label(label, exact=True).fill(value)
                def total():
                    return demo.locator('[aria-live=polite]').inner_text()
                assert 'NT$ 600' in total()
                amount('每月寄信封數', '2000')
                amount('每月傳輸量（GB）', '110')
                amount('儲存空間（GB）', '10')
                assert 'NT$ 1,440' in total()
                demo.get_by_label('會員登入').check()
                assert 'NT$ 7,440' in total()
                demo.get_by_role('button',name='只展示服務').click()
                assert 'NT$ 1,080' in total()
                amount('網域年費', '-1')
                assert '請檢查' in total()
                demo.get_by_role('button',name='還原示例').click()
                assert 'NT$ 600' in total()
                launch = page.locator('#launch')
                tasks = launch.get_by_role('checkbox')
                assert tasks.count() == 12
                tasks.first.check()
                page.reload()
                page.wait_for_function("window.dataLayer.some(row=>row[0]==='event')")
                page.wait_for_selector('#launch input:checked')
                assert '1 / 12' in launch.get_by_role('status').inner_text()
                launch.get_by_role('button', name='重設檢查表').click()
                launch.get_by_role('button', name='保留進度').click()
                assert tasks.first.is_checked()
                for task in tasks.all():
                    task.check()
                assert '已完成全部' in launch.inner_text()
                launch.get_by_role('button', name='重設檢查表').click()
                launch.get_by_role('button', name='確認清除').click()
                assert '0 / 12' in launch.inner_text()
            if slug=='cases/shopee2multi':
                page.get_by_role('button',name='移除深藍 500 ml').click()
                assert '3 列' in page.locator('#example').inner_text()
            if slug=='cases/ai-customer-service':
                page.get_by_role('button',name='對照原話').click()
                assert '避開 14:00' in page.locator('#example').inner_text()
            if slug=='cases/warehouse-automation':
                result = page.locator('#allocation')
                assert '剩下 30 件，占用 1 個儲位' in result.inner_text()
                for value, expected in [('0','3 個儲位'),('20','2 個儲位'),('100','1 個儲位'),('200','0 個儲位'),('201','請輸入'),('','請輸入')]:
                    page.locator('#quantity').fill(value)
                    assert expected in result.inner_text()
                page.locator('#example input[type=range]').press('End')
                assert '剩下 0 件' in result.inner_text()
            if slug=='cases/ai-risk-screening':
                for year in ['1972','1995','1986']:
                    page.select_option('#birthYear',year)
                    result = page.locator('#example').inner_text()
                    assert '保留待查' in result
                    assert ('0 筆年份相符' if year=='1995' else year+' 年相符') in result
            demo = page.locator('#example')
            if slug=='cases/land-search':
                demo.locator('button').click()
                assert '140 平方公尺' in demo.inner_text()
                demo.locator('#land').fill('101')
                assert '合計 120' in demo.inner_text()
                demo.locator('#land').fill('999')
                assert '找不到' in demo.locator('[role=status] p').last.inner_text()
            if slug=='cases/membership-rebuild':
                for expected in ['發現 2 筆','2 筆餘額都相符','先看總額']:
                    demo.locator('button').click()
                    assert expected in demo.inner_text()
            if slug=='cases/ai-site-assistant':
                demo.locator('select').select_option('test.example')
                demo.locator('button').click()
                assert '模擬確認完成' in demo.inner_text()
                demo.locator('select').select_option('shop.example')
                assert not demo.locator('[role=status] small').inner_text().endswith('。')
                assert '待確認的變更' in demo.inner_text() and '6 小時' in demo.inner_text()
            if slug=='cases/ecommerce-checkout':
                demo = page.locator('#example')
                message = demo.locator('[role=status] > p')
                assert message.inner_text() == '商品頁會把選好的款式帶進購物車。'
                demo.locator('#cup').select_option(label='杏桃')
                demo.get_by_role('button',name='直接加入購物車').click()
                assert '商品小計 ¥2100' in message.inner_text()
                demo.get_by_role('button',name='模擬下單').click()
                assert '付款結果待確認' in message.inner_text()
                demo.get_by_role('button',name='查看付款結果').click()
                assert '模擬付款成功' in message.inner_text()
                demo.get_by_role('button',name='換另一種方式試試').click()
                assert '換站後要重選款式' in message.inner_text()
                demo.get_by_role('button',name='前往代購網站').click()
                assert '請在代購網站重新選擇同款' in message.inner_text()
                demo.get_by_role('button',name='選擇海藍').click()
                assert '款式不同' in message.inner_text()
                demo.get_by_role('button',name='選擇杏桃').click()
                assert '商品小計 ¥2100' in message.inner_text()
            if slug=='cases/tourism-membership':
                demo = page.locator('#example')
                for i, name in enumerate(['老街咖啡','港邊燈塔','山頂郵局'],1):
                    stop = demo.get_by_role('button', name=name)
                    stop.click()
                    assert stop.is_disabled() and f'已集 {i} / 3' in demo.inner_text()
                assert '老街咖啡 → 港邊燈塔 → 山頂郵局' in demo.inner_text()
                demo.get_by_role('button',name='重新集章').click()
                assert '已集 0 / 3' in demo.inner_text() and '小島全程紀念卡' not in demo.inner_text()
            assert page.evaluate('document.documentElement.scrollWidth') == width, (width, slug)
            if slug.startswith('insights/'):
                boxes=demo.get_by_role('checkbox')
                total=boxes.count()
                assert total>=3
                steps = demo.locator('[id^="step-"]')
                assert steps.count() == total
                assert all(steps.nth(i).get_by_role('checkbox').count() == 1 and
                           demo.locator(f'a[href="#step-{i+1}"]').count() >= 1 for i in range(total))
                if demo.locator('details').count():
                    tip = demo.locator('details').first
                    tip.locator('summary').click()
                    assert tip.locator('p').is_visible()
                    tip.locator('summary').click()
                for box in boxes.all():
                    box.check()
                assert f'已完成 {total} / {total}' in demo.inner_text()
                demo.get_by_role('button',name='重新檢查').click()
                assert f'已完成 0 / {total}' in demo.inner_text()
                assert page.locator('main a[href^="/cases/"]').count()>=2
            if slug=='insights/automation-checklist':
                assert '6 小時' in page.locator('#example').inner_text()
                page.locator('#volume').press('Home')
                assert '多花 2 小時' in page.locator('#example').inner_text()
                for _ in range(3):
                    page.locator('#volume').press('ArrowRight')
                assert '剛好抵銷維護時間' in page.locator('#example').inner_text()
                page.locator('#volume').press('End')
                assert '省下 38 小時' in page.locator('#example').inner_text()
            event = 'view_case' if slug.startswith('cases/') else 'view_article' if slug.startswith('insights/') else {'start':'view_start','insights':'view_insights','cases':'view_cases','about':'view_about','faq':'view_faq','pricing':'view_pricing'}.get(slug, 'view_service')
            expected_position = {'tools': 'tools', 'tools/website-checklist': 'checklist'}.get(slug)
            if expected_position:
                page.locator('main a[href="/tools/website-checkup"]').scroll_into_view_if_needed()
                page.wait_for_function("name => dataLayer.some(e => e[1] === name)", arg=impression)
            recorded = events(page)
            previews = [e[2] for e in recorded if e[1] == impression]
            fields = {'service_path': '/' + slug}
            assert previews == ([{**fields, 'preview_position': expected_position, 'checkup_phase': phase}]
                                if expected_position else [])
            expected = [['event', event, fields]]
            if slug == 'tools/website-checklist':
                expected.insert(0, ['event', 'website_check_view', fields])
            assert [e for e in recorded if e[1] not in ('estimate_view', impression)] == expected
            if slug=='cases':
                listing = page.locator('#case-list')
                for name, count in [('AI 應用',3),('網站與電商',5),('企業系統',2),('流程自動化',2),('全部',12)]:
                    listing.get_by_role('button',name=name).click()
                    assert listing.locator('a').count()==count
                    assert page.evaluate('document.documentElement.scrollWidth')==width
            if slug=='cases/land-search':
                page.get_by_role('button',name='用這個案例開頭').click()
                message = page.locator('[name=message]')
                assert '土地情資搜尋' in message.input_value()
                assert message.evaluate('e=>document.activeElement===e')
                message.fill('自己的需求')
                assert page.get_by_role('button',name='用這個案例開頭').count()==0
                assert events(page)[-1][1]=='consultation_start'
            if slug in ('about','insights'):
                hero=page.locator('main a.cta').first
                bounds=hero.bounding_box()
                assert bounds['y'] >= 0 and bounds['y'] + bounds['height'] <= (568 if width==320 else 768), (width,slug,bounds)
                assert hero.get_attribute('href') == '#contact'
                assert page.locator('main #contact > h2').inner_text() == '免費諮詢'
            if slug=='insights':
                search = page.get_by_label('找文章', exact=True)
                search.fill('dns')
                assert page.locator('main a[href="/insights/domain-connected-site-not-opening"]').is_visible()
                search.fill('no-such-article-test')
                assert not page.locator('main a[href^="/insights/"]').count()
                page.get_by_role('button', name='顯示全部文章').click()
                page.locator('main a[href="#work-topics"]').click()
                assert page.url.endswith('#work-topics')
                assert page.locator('#work-topics').is_visible()
            if slug=='tools/website-checklist':
                assert page.locator('main #contact > h2').inner_text() == '免費諮詢'
                report = page.get_by_role('button', name='自查報告', exact=True)
                assert report.is_disabled()
                assert page.get_by_role('heading', name='你的自查報告').count() == 0
                groups = page.get_by_role('radiogroup')
                first = groups.first.get_by_role('radio')
                first.first.focus()
                page.keyboard.press('ArrowRight')
                assert first.nth(1).is_checked() and first.nth(1).evaluate('el => el === document.activeElement')
                page.keyboard.press('Tab')
                assert not groups.first.evaluate('el => el.contains(document.activeElement)')
                page.get_by_role('button', name='加備註').first.click()
                note = page.get_by_label('實測紀錄（選填，不要填密碼或客戶個資）')
                note.fill('測試用備註')
                names = [e[1] for e in events(page)]
                assert names.count('website_check_status') == names.count('website_check_start') == 1
                assert 'website_check_report_view' not in names
                report.click()
                page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_report_view')")
                report.click()  # already active
                views = [e[2] for e in events(page) if e[1]=='website_check_report_view']
                assert len(views) == 1 and views[0]['answered_count'] == 1 and views[0]['report_stage'] == 'partial'
                assert '測試用備註' not in str(events(page))
                assert groups.count() == 0
                assert '另有 7 項未填' in page.locator('#check-start').inner_text()
                assert '測試用備註' in page.locator('#check-start').inner_text()
                page.evaluate("""Object.defineProperty(navigator, 'clipboard', {
                    value: {writeText: async text => {window.copied = text}}
                })""")
                page.get_by_role('button', name='複製摘要').click()
                page.get_by_text('摘要已複製', exact=True).wait_for()
                assert page.evaluate('window.copied')
                page.get_by_role('button', name='修改答案').click()
                assert note.input_value() == '測試用備註'
                groups.nth(1).get_by_role('radio').first.check()
                assert first.nth(1).is_checked()
                for radio in page.get_by_role('radio',name='正常').all(): radio.click()
                assert '已完成 8 / 8' in page.locator('main').inner_text()
                page.get_by_role('button',name='查看自查報告').click()
                page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_report_view' && e[2].report_stage==='complete')")
                views = [e[2] for e in events(page) if e[1]=='website_check_report_view']
                assert len(views) == 2 and views[1]['answered_count'] == 8
                assert not any(e[1].startswith('website_check_sample') for e in events(page))
                assert '8 項都正常' in page.locator('#check-start').inner_text()
                assert page.locator('#check-start details').count() == 8
                page.get_by_role('button',name='重新檢查').click()
                assert '已完成 0 / 8' in page.locator('main').inner_text()
            if slug.endswith('-calculator'):
                page.evaluate("""Object.defineProperty(navigator, 'clipboard', {
                    value: {writeText: async text => {window.copied = text}}
                })""")
                field = page.locator('main input[type=number]').first
                default = field.input_value()
                field.fill('')
                copy = page.get_by_role('button', name='複製摘要')
                assert copy.is_disabled()
                if slug=='tools/website-cost-calculator':
                    assert page.get_by_role('status').filter(has_text='9,999,999').inner_text().endswith('整數')
                field.fill('12')
                copy.click()
                assert ('每年約省' if 'automation' in slug else '網域年費 NT$12') in page.evaluate('window.copied')
                page.get_by_role('button', name='修改數值').click()
                assert page.evaluate("document.activeElement.matches('input')")
                page.get_by_role('button', name='重新試算').click()
                assert field.input_value() == default
            if slug=='tools/website-cost-calculator':
                page.get_by_role('radio').last.check()
                assert 'NT$22,200' in page.locator('main').inner_text()
            if slug=='tools/automation-time-calculator':
                assert '2.9 個月' in page.locator('main').inner_text()
                page.locator('main summary').first.click()
            page.locator('main summary').first.click()
            assert page.locator('main details[open]').count() == 1
            if slug == 'faq':
                assert page.locator('main summary').count() == 15
                marks = page.locator('main summary').evaluate_all("els=>els.map(el=>getComputedStyle(el,'::after').content)")
                assert '−' in marks[0] and all('＋' in mark for mark in marks[1:]), marks
                for summary in page.locator('main summary').all()[1:]:
                    summary.click()
                assert page.locator('main details[open]').count() == 15
                assert page.evaluate('document.documentElement.scrollWidth') == width
            if slug=='website-services':
                assert page.locator('main a.cta').first.get_attribute('href')=='/ai-website-rescue'
            if slug == 'tools/website-checklist':
                assert not page.locator('#check-start a[href="#contact"]').count()
                first.nth(1).check()
                report.click()
            if slug == 'start':
                # The guide's primary CTA is the free checklist, not the contact form.
                page.click('main a.cta[href="/tools/website-checklist"]')
                page.wait_for_url(ORIGIN + 'tools/website-checklist')
                continue
            event_start = len(events(page))
            page.click('main a.cta[href="#contact"]')
            clicks = [row[1] for row in events(page)[event_start:]]
            assert clicks.count('click_consultation') == 1, clicks
            if slug == 'tools/website-checklist':
                assert clicks.count('website_check_share') == 1, clicks
                assert '未填 7 項' in page.locator('#contact textarea[name=checklist]').input_value()
            assert page.url.endswith('#contact')
        page.goto(ORIGIN + 'tools/website-checklist/sample')
        page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_sample_view')")
        summary = page.locator('main h2 + p').first
        summary.scroll_into_view_if_needed()
        page.wait_for_function("dataLayer.some(e=>e[1]==='website_check_sample_visible')")
        page.locator('footer').scroll_into_view_if_needed()
        summary.scroll_into_view_if_needed()
        assert [e[1] for e in events(page) if e[1].startswith('website_check_')] == [
            'website_check_sample_view', 'website_check_sample_visible']
        assert not errors, errors
        print('Guides PASS', width)
        page.close()

    page = browser.new_page(reduced_motion='reduce')
    page.set_default_timeout(5000)
    page.route('**/*', serve_page)
    assets = []
    page.on('request', lambda req: assets.append(req.url) if req.url.startswith(ORIGIN+'assets/') else None)
    page.goto(ORIGIN, referer='https://chatgpt.com/c/private-thread')
    page.wait_for_function("window.dataLayer.some(row=>row[1]==='ai_referral')")
    assert [e[2]['ai_source'] for e in events(page) if e[1]=='ai_referral']==['chatgpt']
    for answer in [2,1,2]:
        page.click(f'#play button:nth-child({answer})')
        page.click('#next')
    page.wait_for_function("window.dataLayer.some(row=>row[1]==='game_complete')")
    names = [row[1] for row in events(page)]
    assert names.count('game_start') == names.count('game_complete') == 1
    assert any('/Home-' in url for url in assets) and not any('/Inner-' in url for url in assets), assets
    assets.clear()
    page.click('#services a[href="/web-design"]')
    page.wait_for_url(ORIGIN + 'web-design')
    page.wait_for_function("window.dataLayer.some(row=>row[1]==='view_service')")
    assert any('/Inner-' in url for url in assets) and not any('/Home-' in url for url in assets), assets
    responses = iter([False, True])
    page.route('**/api/send-email', lambda route: route.fulfill(json={'success': next(responses)}))
    page.fill('[name=nickname]', '測試')
    page.fill('[name=reply]', 'private@example.com')
    page.fill('[name=message]', '測試內容不應進入分析事件')
    for expected in ['內容已保留', '諮詢已送出']:
        page.click('#letter button[type=submit]')
        page.locator('#status', has_text=expected).wait_for()
        if expected == '內容已保留':
            assert 'generate_lead' not in str(events(page))
    rows = events(page)
    assert [row[1] for row in rows] == ['view_service', 'consultation_start', 'form_error', 'generate_lead'], rows
    assert rows[-1][2]['ai_source']=='chatgpt'
    calls = page.evaluate('window.clarity.q.map(args => Array.from(args))')
    assert ['set','ai_source','chatgpt'] in calls
    assert calls.count(['event','generate_lead'])==1
    assert not any(v in str(calls)+str(rows) for v in ['private-thread','測試','private@example.com'])
    page.fill('[name=nickname]', '第二次')
    assert [row[1] for row in events(page)].count('consultation_start') == 2
    assert not any(value in str(rows) for value in ['測試', 'private@example.com'])
    page.close()
    for width in [320, 768, 801, 1024, 1440]:
        page = browser.new_page(viewport={'width':width,'height':560}, reduced_motion='reduce')
        page.set_default_timeout(4000)
        page.route('**/*',serve_page)
        page.goto(ORIGIN)
        page.keyboard.press('Tab')
        assert page.locator('.skip-main').evaluate('el=>el===document.activeElement')
        page.keyboard.press('Enter')
        page.wait_for_function("document.activeElement.id==='main-content'")
        page.goto(ORIGIN)
        if width<=800:
            page.click('#menu')
        for i, count in enumerate([8,4,8]):
            toggle = page.locator('nav summary').nth(i)
            toggle.click()
            assert page.locator('nav details[open]').count() == 1 and toggle.evaluate('s=>s.parentElement.open'), (width,i)
            links = page.locator('nav details[open] a')
            assert links.count() == count
            assert links.evaluate_all('els=>els.every(e=>e.offsetHeight>=44 && e.getBoundingClientRect().right<=innerWidth && e.getBoundingClientRect().left>=0)')
        page.keyboard.press('Escape')
        assert not page.locator('nav details[open]').count()
        page.locator('nav summary').nth(2).click()
        page.click('nav a[href="/cases"]')
        page.wait_for_url(ORIGIN+'cases')
        page.click('main a[href="/cases/insurance-automation"]')
        page.wait_for_url(ORIGIN+'cases/insurance-automation')
        assert page.locator('main h1').is_visible()
        page.close()
    for slug,width in [('',320),('pricing',768),('pricing',1440)]:
        page = browser.new_page(viewport={'width':width,'height':800}, reduced_motion='reduce')
        page.set_default_timeout(5000)
        page.route('**/*',serve_page)
        page.goto(ORIGIN+slug)
        box=page.locator('#estimate')
        box.scroll_into_view_if_needed()
        page.wait_for_function("window.dataLayer.some(e=>e[1]==='estimate_view')")
        for goal, amounts in [('改善現有網站',['8,000']*4+['3,000','8,000','8,000']),('從零建站',['8,000','18,000']),('減少重工',['15,000','5,000','15,000']),('管理訂單',['20,000','35,000'])]:
            box.get_by_role('button',name=goal).click()
            for index,amount in enumerate(amounts):
                box.get_by_role('radio').nth(index).check()
                assert box.locator('strong').inner_text()=='NT$'+amount+' 起'
                assert page.evaluate('document.documentElement.scrollWidth')==width
        box.get_by_role('checkbox').check()
        assert 'NT$40,000 起' in box.inner_text()
        box.locator('[data-placement=estimate]').click()
        page.get_by_role('button',name='將試算結果加入需求').click()
        field=page.locator('[name=message]')
        assert '40,000' in field.input_value()
        field.fill('請保留草稿')
        box.get_by_role('checkbox').uncheck()
        box.locator('[data-placement=estimate]').click()
        assert field.input_value()=='請保留草稿'
        assert [e[1] for e in events(page) if e[1] in ['estimate_view','assessment_start','estimate_complete','click_consultation','consultation_start']]==['estimate_view','assessment_start','estimate_complete','click_consultation','consultation_start','click_consultation']
        assert '請保留草稿' not in str(events(page))
        box.get_by_role('button',name='重新評估').click()
        assert box.get_by_role('radio').count()==0
        page.close()
    for width in [320,1440]:
        page=browser.new_page(viewport={'width':width,'height':820},reduced_motion='reduce')
        page.set_default_timeout(5000)
        page.route('**/*',serve_page)
        page.goto(ORIGIN)
        page.evaluate("document.querySelector('#daily').scrollIntoView()")
        daily=page.locator('#daily')
        daily.locator('button').first.click()
        daily.locator('button').nth(1).click()
        assert daily.locator('a[href^="/cases/"]').count()==2
        daily.locator('summary').click()
        assert 'NT$61,600' in daily.inner_text()
        daily.locator('input[type=range]').press('Home')
        assert '每年約省 0 小時' in daily.inner_text()
        daily.locator('input[type=number]').first.fill('')
        assert '正整數' in daily.inner_text()
        assert page.evaluate('document.documentElement.scrollWidth')==width
        daily.locator('a[href="#contact"]').click()
        page.get_by_role('button',name='帶入選好的工作困擾').click()
        assert '同一份資料' in page.input_value('[name=message]')
        page.close()
    print('Navigation PASS')
    page = browser.new_page(java_script_enabled=False)
    page.route('**/*', serve_page)
    for slug in ROUTES:
        page.goto(ORIGIN + slug)
        assert page.locator('h1').is_visible() and page.locator('main details').count() >= 2
    page.close()
    print('Static HTML and analytics PASS')
