from pages import check_pages
from playwright.sync_api import sync_playwright
from pathlib import Path

import os
os.chdir(Path(__file__).resolve().parent)
Path('../test-results').mkdir(exist_ok=True)
dist=Path('../dist')
def serve(route):
 url=route.request.url
 if url.startswith('https://localhost/'):
  file=url.split('localhost/')[1].split('?')[0] or 'index.html'
  route.fulfill(path=dist/('website-services.html' if file=='website-services' else file))
 else:route.fulfill(body='',content_type='text/css')
def check_contact_spacing(page):
 # Compare both sides of the slash with the preceding pricing label.
 gaps = page.evaluate("""() => ['#price', '#contact'].map(id => {
   const label = document.querySelector(id + ' > small')
   const text = label.firstChild
   const rect = i => {
     const range = document.createRange()
     range.setStart(text, i)
     range.setEnd(text, i + 1)
     return range.getBoundingClientRect()
   }
   const slash = rect(text.data.indexOf('/'))
   const title = rect(text.data.search(/[A-Z]/))
   return [slash.left - rect(1).right, title.left - slash.right, title.top - slash.top]
 })""")
 assert all(abs(a-b)<1 for a,b in zip(*gaps)) and gaps[1][2]==0, gaps

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 check_pages(b)
 # Exercise built HTML on simulated hosts. No requests leave the browser.
 for host in ['www.i-design.app', 'preview.vercel.app', 'localhost']:
  page = b.new_page()
  origin = 'https://' + host + '/'
  trackers = []
  def analytics_route(route):
   url = route.request.url
   if url.startswith(origin):
    route.fulfill(path=dist / (url[len(origin):].split('?')[0] or 'index.html'))
   elif 'googletagmanager.com' in url or 'google-analytics.com' in url:
    trackers.append(url)
    route.fulfill(body='', content_type='application/javascript')
   else:
    route.abort()
  page.route('**/*', analytics_route)
  page.goto(origin)
  page.wait_for_selector('#play [data-testid="option"]', timeout=5000)
  production = host == 'www.i-design.app'
  assert trackers == (['https://www.googletagmanager.com/gtag/js?id=G-NP5C3BRW97'] if production else []), trackers
  configs = page.evaluate("Array.from(window.dataLayer || [], item => Array.from(item)).filter(row => row[0] === 'config')")
  assert configs == ([['config', 'G-NP5C3BRW97']] if production else []), configs
  page.close()
 for w,h in [(375,812),(390,844),(768,1024),(1280,800),(1440,900)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',locale='zh-TW')
  p.set_default_timeout(3500)
  p.route('**/*',serve)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  p.goto('https://localhost/')
  p.wait_for_selector('#play [data-testid="option"]')
  p.evaluate('async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>{i.loading="eager";return i.decode()}))}')
  assert p.evaluate('document.documentElement.scrollWidth')==w
  assert ''.join(p.locator('h1').text_content().split())=='網站做好了，接下來呢？'
  assert p.locator('#price tr').count()==5
  assert p.locator('#price td:first-child a').all_inner_texts()[:3]==['網站部署上線','AI 網站卡關救援','詢價不漏接']
  assert p.locator('#price td:last-child').all_inner_texts()[:3]==['NT$3,000 起','NT$8,000 起','NT$15,000 起']
  assert p.locator('h1, #price td, #services article').evaluate_all('items=>items.every(el=>el.scrollWidth<=el.clientWidth+1)')
  check_contact_spacing(p)
  p.screenshot(path=f"../test-results/react-{w}.png",full_page=True,animations='disabled')
  assert '網店店長' in p.inner_text('#work') and '親手答對' in p.inner_text('#work')
  assert '看看費用' not in p.inner_text('#services')
  assert p.locator('#services article a').all_inner_texts()==['看修復與驗收方式 →','看詢價流程 →','看哪些工作能自動化 →']
  p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
  click=p.click
  if w<=800:
   click('#menu');assert p.is_visible('nav');p.keyboard.press('Escape');assert not p.is_visible('nav');click('#menu')
  click('nav a[href="#work"]');assert p.url.endswith('#work')
  for n in range(1,9):
   click('#forwardPose');assert p.get_attribute('#poseNo','aria-label').startswith(f'第 {n%8+1} 個')
   p.eval_on_selector('#pose','e=>e.decode()')
  click('#backPose');assert '第 8 ' in p.get_attribute('#poseNo','aria-label')
  click('#cycle');assert p.get_attribute('#cycle','title')=='暫停';click('#cycle')
  click('#next');click('#prev')
  for i,correct in enumerate([2,1,2]):
   click(f'#play button:nth-child({3-correct})');assert p.is_visible('[aria-invalid="true"]')
   click(f'#play button:nth-child({correct})');assert p.locator('[data-testid="inked"]').count()==i+1
   click('#next')
  assert '三枚章集滿' in p.inner_text('#reply')
  assert '已通知客人' in p.inner_text('#work')
  assert p.locator('#play a').evaluate_all('links=>links.map(a=>a.pathname)')==['/ai-website-rescue','/ai-automation']
  click('#resetGame');assert p.locator('[data-testid="inked"]').count()==0
  for item in p.locator('main summary').all():
   item.click();assert item.evaluate('e=>e.parentElement.open');item.click()
  assert not p.evaluate('document.querySelector("#letter").checkValidity()')
  requests=[]
  def contact(route):
   requests.append(route.request.post_data_json)
   code=[502,429,200][len(requests)-1]
   route.fulfill(status=code,json={'success':code==200})
  p.route('https://localhost/api/send-email',contact)
  submit='#letter [type=submit]'
  click(submit)
  assert not requests
  for k,v in zip(['nickname','reply','message'],['測試','test@example.com','網站調整']):p.fill('[name='+k+']',v)
  assert p.locator('#copy').count()==0
  p.fill('[name=message]','字'*401)
  assert len(p.input_value('[name=message]'))==400
  p.fill('[name=reply]','test@localhost')
  click(submit)
  p.locator('#status > p',has_text='信箱').wait_for();assert not requests
  p.fill('[name=reply]','test@example.com')
  assert not errors,errors
  # Chromium logs the two intentional failed HTTP responses.
  errors.clear()
  for expected in ['內容已保留','次數過多','諮詢已送出']:
   p.eval_on_selector('#letter','f=>{f.requestSubmit();f.requestSubmit()}')
   p.locator('#status > p',has_text=expected).wait_for()
   if expected!='諮詢已送出':assert p.input_value('[name=message]')=='字'*400
   if expected=='內容已保留':
    assert '送出失敗？複製內容寄到 service@i-design.app' in p.inner_text('#status')
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.draft=t}})")
    click('#copy');assert 'test@example.com' in p.evaluate('window.draft')
    assert p.locator('#copy').count()==0
   if expected=='次數過多':
    p.evaluate("navigator.clipboard.writeText=async()=>{throw Error()};void 0")
    click('#copy');assert '字'*400 in p.input_value('#fallback')
    assert p.locator('#copy').count()==0
  assert p.locator('#copy').count()==0
  assert len(requests)==3 and all(r==dict(nickname='測試',reply='test@example.com',message='字'*400,source='/') for r in requests)
  assert not p.input_value('[name=message]') and not p.input_value('[name=reply]')
  assert all('Failed to load resource' in e and ('502' in e or '429' in e) for e in errors),errors
  print(w,'PASS',flush=True);p.close()
 # Extra breakpoints have intentionally different layouts from the V8 reference.
 for w,h in [(320,568),(360,740),(568,320),(800,600),(801,600),(1024,768),(1920,1080)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',locale='zh-TW')
  p.route('**/*',serve)
  p.goto('https://localhost/')
  p.wait_for_selector('#play [data-testid="option"]')
  assert p.evaluate('document.documentElement.scrollWidth')==w
  assert p.locator('footer .logo[href="/"]').is_visible()
  assert p.locator('header .logo').evaluate('e=>e.offsetHeight>=44')
  assert p.locator('[data-testid="pager"] button').evaluate_all('els=>els.length===3 && els.every(e=>e.offsetWidth>=44 && e.offsetHeight>=44)')
  if w<=800:
   assert p.locator('#menu').evaluate('e=>e.offsetHeight>=44')
   p.click('#menu')
   assert p.locator('nav summary,nav > a').evaluate_all('els=>els.length===5 && els.every(e=>e.offsetHeight>=44)')
   assert p.locator('nav').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
   p.locator('nav summary').first.click()
   p.click('nav a[href="/website-services"]')
   p.wait_for_url('https://localhost/website-services')
   p.locator('nav#navigation').wait_for(state='hidden')
   p.goto('https://localhost/')
   p.wait_for_selector('#play [data-testid="option"]')
  else:
   assert p.is_visible('nav') and not p.is_visible('#menu')
  if w==360:
   def swipe(target):
    for kind,x in [('touchstart',250),('touchend',50)]:
     point=dict(identifier=1,clientX=x,clientY=50)
     p.dispatch_event(target,kind,dict(touches=[point] if kind=='touchstart' else [],changedTouches=[point]))
   swipe('button[aria-label^="懶豆"]')
   p.locator('#poseNo i:nth-child(2)[aria-current="true"]').wait_for()
   swipe('[data-testid="board"]')
   p.get_by_role('button',name='驗收',pressed=True).wait_for()
  print(w,h,'RWD PASS',flush=True)
  p.close()
 p=b.new_page(java_script_enabled=False)
 p.route('**/*',serve)
 p.goto('https://localhost/')
 assert p.locator('h1').is_visible() and p.locator('#price tr').count()==5
 assert p.locator('#services article').count()==3 and p.locator('#contact a[href^="mailto:"]').is_visible()
 print('No-JS content PASS')
 b.close()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page(viewport={'width':1440,'height':900})
 p.route('**/*',serve)
 p.goto('https://localhost/')
 p.wait_for_selector('#play [data-testid="option"]')
 p.wait_for_selector('#poseNo i:nth-child(2)[aria-current="true"]',timeout=8500)
 p.click('#cycle')
 p.locator('[data-testid="board"]').scroll_into_view_if_needed()
 p.wait_for_selector('#play [data-testid="ticket"]',timeout=10000)
 assert p.locator('[data-testid="inked"]').count()==0
 p.click('#auto')
 print('Autoplay PASS')
 b.close()
