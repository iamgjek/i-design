import { checkupLive } from '../shared/checkup-phase.js'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sourceName } from '../shared/sources.js'
test('missing page is branded and excluded from search', () => {
  const doc = readFileSync('dist/404.html', 'utf8')
  assert.match(doc, /data-not-found/)
  assert.match(doc, /懶豆/)
  assert.match(doc, /content="noindex"/)
})
import test from 'node:test'

const html = readFileSync('dist/index.html', 'utf8')
const site = 'https://www.i-design.app/'
test('server-rendered homepage has searchable content without JavaScript', () => {
  const body = html.split('<body>')[1]
  assert.equal(body.match(/<h1[ >]/g)?.length, 1)
  for (const term of [
    '網站設計',
    '流程自動化',
    '企業形象網站',
    'NT$8,000',
    '送出諮詢',
    '你可能想問',
  ])
    assert.ok(body.includes(term), term)
  assert.doesNotMatch(html, /RESEND_API_KEY|api\.resend\.com|開啟郵件草稿/)
})
test('canonical, structured data and discovery files agree', () => {
  assert.ok(html.includes('href="' + site + '" rel="canonical"'))
  assert.ok(html.includes('content="' + site + '" property="og:url"'))
  const schema = JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])
  assert.equal(schema['@graph'][0].url, site)
  assert.ok(readFileSync('dist/sitemap.xml', 'utf8').includes('<loc>' + site + '</loc>'))
  assert.ok(readFileSync('dist/robots.txt', 'utf8').includes('Sitemap: ' + site + 'sitemap.xml'))
})

test('production HTML loads the original GA4 property exactly once', () => {
  const id = 'G-NP5C3BRW97'
  const head = html.split('</head>')[0]
  const loader = head.match(/<script id="ga4">([\s\S]*?)<\/script>/)
  assert.ok(loader, 'Missing GA4 bootstrap in built head')
  assert.equal(html.split('googletagmanager.com/gtag/js').length - 1, 1)
  for (const hostname of [
    'www.i-design.app',
    'i-design.app',
    'preview.vercel.app',
    'localhost',
    'www.i-design.app.example',
  ]) {
    const scripts = []
    const ready = []
    const context = {
      location: { hostname },
      addEventListener(name, handler, options) {
        assert.equal(name, 'DOMContentLoaded')
        assert.equal(options.once, true)
        ready.push(handler)
      },
      document: {
        createElement: (tag) => {
          assert.equal(tag, 'script')
          return {}
        },
        head: { appendChild: (script) => scripts.push(script) },
      },
    }
    context.window = context
    runInNewContext(loader[1], context, { timeout: 1000 })
    assert.equal(scripts.length, 0)
    if (!['www.i-design.app', 'i-design.app'].includes(hostname)) {
      assert.equal(scripts.length, 0)
      assert.equal(context.dataLayer, undefined)
      assert.equal(ready.length, 0)
      continue
    }
    assert.equal(ready.length, 1)
    assert.equal(context.dataLayer.length, 2)
    ready[0]()
    assert.deepEqual(scripts, [
      { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + id },
    ])
    assert.equal(typeof context.gtag, 'function')
    assert.equal(context.dataLayer.length, 2)
    assert.equal(context.dataLayer[0][0], 'js')
    assert.deepEqual(Array.from(context.dataLayer[1]), ['config', id])
  }
})

test('social previews and site icons reference deployed assets', () => {
  for (const attr of ['property="og:image"', 'rel="icon"', 'rel="apple-touch-icon"']) {
    const tag = html.match(new RegExp('<[^>]*' + attr + '[^>]*>'))?.[0]
    assert.ok(tag, attr)
    const url = new URL(tag.match(/(?:content|href)="([^"]+)"/)[1], site)
    assert.equal(url.origin, new URL(site).origin)
    assert.ok(readFileSync('dist' + url.pathname).length > 0)
  }
})

test('every public route has unique metadata, working links, GA4 and rendered answers', () => {
  const paths = [
    '/',
    '/start',
    '/website-services',
    '/workflow-assessment',
    '/tools',
    '/tools/website-checkup',
    '/tools/website-audit',
    '/tools/website-checklist',
    '/tools/website-checklist/sample',
    '/tools/automation-time-calculator',
    '/tools/website-cost-calculator',
    '/web-design',
    '/one-page-website',
    '/ai-automation',
    '/custom-development',
    '/technical-consulting',
    '/pricing',
    '/cases/insurance-automation',
    '/cases',
    '/about',
    '/faq',
    '/privacy',
    '/terms',
    '/cases/ai-website-inquiry',
    '/cases/website-from-zero',
    '/cases/shopee2multi',
    '/cases/ai-customer-service',
    '/cases/warehouse-automation',
    '/cases/ai-risk-screening',
    '/cases/ecommerce-checkout',
    '/cases/tourism-membership',
    '/cases/land-search',
    '/cases/membership-rebuild',
    '/cases/ai-site-assistant',
    '/insights',
    '/website-deployment',
    '/website-migration',
    '/website-security',
    '/ai-website-rescue',
    '/inquiry-follow-up',
    '/website-care',
    '/insights/ai-site-google',
    '/insights/vibe-coding-form',
    '/insights/traffic-no-inquiries',
    '/insights/form-spam',
    '/insights/domain-ownership',
    '/insights/ai-search-visibility',
    '/insights/domain-connected-site-not-opening',
    '/insights/ai-website-go-live',
    '/insights/automation-checklist',
    '/insights/excel-to-system',
    '/insights/ai-customer-service',
    '/insights/website-brief',
    '/insights/line-orders',
    '/insights/form-autofill',
    '/insights/daily-excel-report',
    '/insights/repeat-questions',
    '/insights/quote-template',
    '/insights/staff-handover',
    '/insights/order-inbox',
    '/insights/website-cost',
    '/insights/domain-name',
    '/insights/website-hosting',
    '/insights/google-indexing',
  ]
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  const locations = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
  assert.deepEqual(locations.sort(), paths.map((p) => new URL(p, site).href).sort())
  const images = new Set()
  const titles = new Set(),
    descriptions = new Set()
  for (const path of paths) {
    const doc = path === '/' ? html : readFileSync('dist' + path + '.html', 'utf8')
    const url = new URL(path, site).href
    assert.equal(doc.match(/<h1[ >]/g)?.length, 1)
    assert.equal(doc.match(/rel="canonical"/g)?.length, 1)
    assert.ok(doc.includes('href="' + url + '" rel="canonical"'))
    assert.ok(doc.includes('content="' + url + '" property="og:url"'))
    assert.equal(
      doc.match(/<script id="ga4">[\s\S]*?<\/script>/)?.[0],
      html.match(/<script id="ga4">[\s\S]*?<\/script>/)[0],
    )
    const [publicCopy, consultation] = doc.split('<section id="contact">')
    if (path !== '/about') assert.doesNotMatch(publicCopy, /\bIan\b/, path)
    assert.equal(consultation?.includes('href="/about#ian">Ian</a>'), path === '/about', path)
    for (const field of ['website', 'issue', 'reply', 'message'])
      assert.ok(consultation.includes('name="' + field + '"'), path)
    assert.ok(consultation.includes('data-clarity-mask="true"'), path)
    assert.ok(doc.includes('id="letter"') && doc.includes('id="contact"'))
    assert.doesNotMatch(doc, /RESEND_API_KEY|api\.resend\.com|開啟郵件草稿|<!--page-head-->/)
    assert.doesNotMatch(doc, /付費健檢|健檢費|健檢另行收費|健檢.{0,5}NT\$3,000 起/)
    const image = doc.match(/content="([^"]+)" property="og:image"/)[1]
    assert.equal(doc.match(/property="og:image:alt"/g)?.length, 1)
    assert.ok(doc.includes('content="' + image + '" name="twitter:image"'))
    assert.equal(readFileSync('dist' + new URL(image).pathname).readUInt16BE(), 0xffd8)
    images.add(image)
    assert.ok(sourceName(path))
    const footer = doc.split('<footer').at(-1)
    for (const word of [
      '個人工作室',
      '全台遠端服務',
      '懶豆是品牌角色',
      '工作室主人本人執行',
      'service@i-design.app',
      'href="/terms"',
    ])
      assert.ok(footer.includes(word), path + word)
    if (['/', '/terms', '/pricing', '/ai-website-rescue', '/faq'].includes(path)) {
      const main = doc
        .split('<main')[1]
        .split('<section id="contact">')[0]
        .replace(/<[^>]*>/g, '')
      for (const word of [
        '30 分鐘',
        '1 個工作天內',
        '3–5 個工作天',
        '14 天',
        '銀行轉帳',
        '訂金依案件規模另議',
        '診斷費',
        '不收該項修復費',
        '保固',
        '同意',
      ])
        assert.ok(main.includes(word), path + word)
      assert.doesNotMatch(main, /含稅|發票|收據/)
    }
    titles.add(doc.match(/<title>(.+?)<\/title>/)[1])
    descriptions.add(doc.match(/content="([^"]+)" name="description"/)[1])
    for (const [, href] of doc.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (href.startsWith('mailto:')) continue
      const target = new URL(href, url)
      if (target.origin !== new URL(site).origin) {
        assert.equal(target.protocol, 'https:', href)
        continue
      }
      assert.ok(paths.includes(target.pathname), href)
      if (target.hash)
        assert.ok(
          (target.pathname === '/'
            ? html
            : target.pathname === path
              ? doc
              : readFileSync('dist' + target.pathname + '.html', 'utf8')
          ).includes('id="' + target.hash.slice(1) + '"'),
          href,
        )
    }
    if (path === '/') continue
    const root = path.split('/')[1]
    assert.ok(html.includes('href="' + (path.split('/').length > 2 ? '/' + root : path) + '"'))

    const graph = JSON.parse(doc.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
    assert.equal(
      graph.find((item) => item['@type'] === 'BreadcrumbList').itemListElement.at(-1).item,
      url,
    )
    if (path === '/terms') {
      assert.match(doc, /終止合作與退款/)
      assert.match(doc, /逐案以書面/)
      assert.match(doc, /不保證收錄時間、搜尋排名或詢問量/)
      continue
    }
    if (path === '/privacy') {
      assert.match(
        doc,
        /處理完畢後，<span class=\"brand-word\">i-design<\/span> 會保留詢價信 6 個月，期滿後手動刪除/,
      )
      continue
    }
    assert.ok(
      doc.includes('href="#main-content"') &&
        /<main [^>]*id="main-content"[^>]*>[\s\S]*?<details class="[^"]+"( open="")?><summary>/.test(
          doc,
        ),
    )
    const type = {
      '/insights': 'CollectionPage',
      '/cases': 'CollectionPage',
      '/about': 'AboutPage',
      '/faq': 'FAQPage',
    }[path]
    if (type) {
      const entity = graph.find((x) => x['@type'] === type).mainEntity
      if (path === '/faq') {
        assert.equal(entity.length, 15)
        for (const question of entity)
          assert.ok(
            doc.includes('<summary><h3>' + question.name + '</h3></summary>') &&
              doc.includes('<p>' + question.acceptedAnswer.text + '</p>'),
          )
      }
      if (type === 'CollectionPage')
        assert.deepEqual(
          entity.itemListElement.map((item) => item.url),
          paths.filter((p) => p.startsWith(path + '/')).map((p) => new URL(p, site).href),
        )
      if (path === '/about') assert.equal(entity.name, 'Ian')
    } else if (path.startsWith('/cases/') || path.startsWith('/insights/')) {
      const article = graph.find((item) => item['@type'] === 'Article')
      assert.equal(article.url, url)
      if (path.startsWith('/insights/')) {
        assert.equal(article.author['@id'], site + 'about#ian')
        assert.ok(doc.includes('懶豆筆記'))
        assert.ok(doc.includes('href="/about"><span class="brand-word">i-design</span></a>'))
        assert.ok(
          new RegExp(
            '<h1[^>]*>' + article.headline.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</h1>',
          ).test(doc),
        )
        assert.equal(article.articleSection, '知識專欄')
      }
      assert.equal(article.image, image)
      if (path === '/cases/insurance-automation')
        assert.ok(doc.includes('虛構資料') && doc.includes('原型'))
      assert.doesNotMatch(doc, /href="[^"]*\.pdf|src="[^"]*\.pdf/i)
    } else if (
      path.startsWith('/tools') ||
      ['/start', '/website-services', '/workflow-assessment'].includes(path)
    )
      assert.equal(graph.find((item) => item['@type'] === 'WebPage').url, url)
    else if (path !== '/pricing')
      assert.equal(graph.find((item) => item['@type'] === 'Service').url, url)
  }
  assert.equal(images.size, paths.length)
  assert.equal(titles.size, paths.length)
  assert.equal(descriptions.size, paths.length)
})

test('site navigation reaches all pages and service cards describe destinations', () => {
  const nav = html.match(/<nav [^>]*>([\s\S]*?)<\/nav>/)[1]
  for (const [, slug] of readFileSync('dist/sitemap.xml', 'utf8').matchAll(
    /<loc>https:\/\/www\.i-design\.app(\/[^<]+)<\/loc>/g,
  )) {
    // The pilot is discoverable via sitemap only until the public launch.
    if (slug === '/tools/website-audit') continue
    if (slug === '/privacy' || slug === '/terms') {
      assert.ok(html.split('<footer')[1].includes('href="' + slug + '"'))
      continue
    }
    const parent = slug.startsWith('/cases/')
      ? '/cases'
      : slug.startsWith('/insights/')
        ? '/insights'
        : slug.startsWith('/tools/')
          ? '/tools'
          : ''
    if (parent) {
      assert.ok(nav.includes('href="' + parent + '"'))
      assert.ok(
        readFileSync('dist' + parent + '.html', 'utf8')
          .split('<main')[1]
          .includes('href="' + slug + '"'),
        slug,
      )
    } else assert.ok(nav.includes('href="' + slug + '"'), slug)
  }
  assert.doesNotMatch(html, /看看費用|aria-label="網站導覽"/)
  for (const [path, label] of [
    ['/web-design', '企業網站'],
    ['/tools/website-checklist', '開始 8 項自查'],
    ['/ai-website-rescue', '看修復與驗收方式'],
    ['/inquiry-follow-up', '看詢價流程'],
    ['/website-care', '看陪跑內容'],
    ['/ai-automation', '看哪些工作能自動化'],
    ['/custom-development', '產品原型與客製系統'],
  ]) {
    assert.ok(html.includes('href="' + path + '">' + label))
  }
})

test('Ian’s introduction, Lazy Bean aside and consultation link are prerendered on About', () => {
  const about = readFileSync('dist/about.html', 'utf8')
  for (const phrase of [
    '討厭的「厭」',
    '我一直在找更簡單的做法',
    '他可以花 3 天寫程式',
    '跟 Ian 聊聊',
    '搞不好我也討厭',
  ])
    assert.ok(about.split('<body>')[1].includes(phrase), phrase)
  assert.match(about, /<a[^>]*href="#contact"[^>]*>跟 Ian 聊聊/)
  assert.ok(!html.includes('搞不好我也討厭'))
})

test('the indexed portfolio URL permanently redirects to the canonical profile', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
  assert.equal(config.cleanUrls, true)
  assert.equal(config.trailingSlash, false)
  assert.deepEqual(
    config.redirects.find((r) => r.source === '/portfolio'),
    {
      source: '/portfolio',
      destination: '/about',
      permanent: true,
    },
  )
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  assert.ok(sitemap.includes('<loc>' + site + 'about</loc>'))
  assert.ok(!sitemap.includes('/portfolio'))
})

test('website guides connect readers to each other, the calculator and launch checklist', () => {
  const index = readFileSync('dist/insights.html', 'utf8')
  const section = index.split('id="site-topics"')[1].split('</section>')[0]
  const paths = [...section.matchAll(/href="(\/insights\/[^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(paths).size, 4)
  const page = readFileSync('dist/cases/website-from-zero.html', 'utf8')
    .split('<main')[1]
    .split('</main>')[0]
  for (const path of paths) {
    assert.ok(page.includes('href="' + path + '"'))
    const main = readFileSync('dist' + path + '.html', 'utf8')
      .split('<main')[1]
      .split('</main>')[0]
    for (const link of [
      ...paths.filter((x) => x !== path),
      '/cases/website-from-zero#example',
      '/cases/website-from-zero#launch',
      '#contact',
    ])
      assert.ok(main.includes('href="' + link + '"'), path + ' -> ' + link)
  }
})

test('work guides are reachable from the question list and lead to another guide', () => {
  const index = readFileSync('dist/insights.html', 'utf8')
  const topics = index.split('id="work-topics"')[1].split('</section>')[0]
  const links = [...topics.matchAll(/href="(\/insights\/[^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(links).size, 5)
  for (const path of links) {
    const main = readFileSync('dist' + path + '.html', 'utf8')
      .split('<main')[1]
      .split('</main>')[0]
    assert.equal(main.match(/type="checkbox"/g)?.length, 3)
    assert.equal(main.match(/href="\/cases\//g)?.length, 2)
    assert.match(main, /href="\/insights\//)
    assert.ok(main.includes('href="#contact"'))
  }
})

test('each page preloads only its own route and includes CSS for static rendering', () => {
  const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))
  const home = manifest['src/app/Home.tsx']
  const inner = manifest['src/app/Inner.tsx']
  for (const [doc, expected, unused] of [
    [html, home, inner],
    [readFileSync('dist/insights/line-orders.html', 'utf8'), inner, home],
    [readFileSync('dist/404.html', 'utf8'), inner, home],
  ]) {
    const head = doc.split('</head>')[0]
    assert.ok(head.includes('rel="modulepreload" crossorigin href="/' + expected.file + '"'))
    assert.ok(!head.includes(unused.file))
    for (const file of expected.css) {
      assert.ok(head.includes('rel="stylesheet" crossorigin href="/' + file + '"'))
      assert.ok(readFileSync('dist/' + file).length)
    }
  }
})

test('early analytics calls remain queued until both external scripts can start', () => {
  const scripts = []
  const ready = []
  const context = {
    location: { hostname: 'www.i-design.app' },
    document: { createElement: () => ({}), head: { appendChild: (tag) => scripts.push(tag.src) } },
    addEventListener(name, handler, options) {
      assert.equal(name, 'DOMContentLoaded')
      assert.equal(options.once, true)
      ready.push(handler)
    },
  }
  context.window = context
  for (const id of ['ga4', 'clarity-tag']) {
    const source = html.split('<script id="' + id + '">')[1].split('</script>')[0]
    runInNewContext(source, context, { timeout: 1000 })
  }
  context.gtag('event', 'view_article')
  context.clarity('event', 'view_article')
  assert.equal(scripts.length, 0)
  ready.forEach((fn) => fn())
  assert.deepEqual(scripts, [
    'https://www.googletagmanager.com/gtag/js?id=G-NP5C3BRW97',
    'https://www.clarity.ms/tag/zuyu9famvl',
  ])
  assert.deepEqual(Array.from(context.dataLayer[2]), ['event', 'view_article'])
  assert.deepEqual(Array.from(context.clarity.q[0]), ['event', 'view_article'])
})

test('each public URL has one valid modification date matching its content record', () => {
  const pages = JSON.parse(readFileSync('scripts/pages.json', 'utf8'))
  const dates = Object.fromEntries(
    [
      ...readFileSync('src/content/articleDates.ts', 'utf8').matchAll(
        /'([^']+)': \{ published: '([\d-]+)', modified: '([\d-]+)' \}/g,
      ),
    ].map(([, path, , modified]) => [path, modified]),
  )
  const xml = readFileSync('dist/sitemap.xml', 'utf8')
  const entries = [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([\d-]+)<\/lastmod>/g)]
  assert.equal(entries.length, Object.keys(pages).length)
  for (const [, url, date] of entries) {
    assert.equal(date, dates[new URL(url).pathname] ?? pages[new URL(url).pathname].date)
    assert.equal(new Date(date).toISOString().slice(0, 10), date)
    assert.ok(date <= new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' }))
  }
})

test('topic navigation lists every article exactly once and links to both next steps', () => {
  const page = readFileSync('dist/insights.html', 'utf8').split('<main')[1].split('</main>')[0]
  const links = [...page.matchAll(/href="(\/insights\/[^"]+)"/g)].map((m) => m[1])
  const expected = [
    ...readFileSync('dist/sitemap.xml', 'utf8').matchAll(
      /<loc>https:\/\/www\.i-design\.app(\/insights\/[^<]+)<\/loc>/g,
    ),
  ].map((m) => m[1])
  assert.deepEqual(links.sort(), expected.sort())
  for (const path of ['/tools/website-checklist', '/ai-website-rescue'])
    assert.ok(page.includes('href="' + path + '"'))
  assert.match(page, /<h3>[^<]+<\/h3>/)
})
test('home sections are sequential and the checklist starts at its first task', () => {
  const markers = [
    ...html
      .split('<main')[1]
      .replaceAll('<!-- -->', '')
      .matchAll(/<(?:small|h2)[^>]*>(0\d)　/g),
  ].map((m) => m[1])
  assert.deepEqual(markers, ['01', '02', '03', '04', '05', '06', '07', '08', '09'])
  assert.match(html, /<h2[^>]*>你可能想問<\/h2>/)
  assert.match(readFileSync('dist/tools/website-checklist.html', 'utf8'), /id="check-start"/)
})

test('checkup matches the release phase and existing verification links remain usable', () => {
  const preview = readFileSync('dist/tools/website-checkup.html', 'utf8')
  const audit = readFileSync('dist/tools/website-audit.html', 'utf8')
  if (checkupLive) {
    for (const page of [preview, audit]) {
      assert.match(page, /id="audit"/)
      assert.doesNotMatch(page, /上線通知我|id="checkup"/)
    }
    return
  }
  assert.match(preview, /id="checkup"/)
  assert.match(preview, /上線通知我/)
  for (const title of [
    '訪客聯絡方式',
    '連結與導覽',
    '搜尋引擎看到的資料',
    '手機與電腦版面',
    '上線與速度',
    '資安基本檢查',
  ]) {
    assert.ok(preview.includes('<h3>' + title + '</h3>'))
    assert.ok(preview.includes('</span>' + title + '</td>'))
  }
  const sample = preview.split('aria-label="模擬報告"')[1].split('<form')[0]
  assert.match(sample, /網站自動巡檢報告　／　單頁六項抽查/)
  assert.match(
    sample,
    /3<\/b><br>項通過.*2<\/b><br>項建議確認.*1<\/b><br>項需修復.*0<\/b><br>項未完成/,
  )
  assert.match(sample, /逐項檢查紀錄.*手機「立即詢價」.*有效取樣 3\/3.*懶豆陪你看這份報告/s)
  assert.match(preview, /PageSpeed Insights/)
  assert.doesNotMatch(preview, /12 秒後收到通知|對照手機與電腦截圖|憑證還有 68 天/)
  for (const [, path] of readFileSync('dist/sitemap.xml', 'utf8').matchAll(
    /<loc>https:\/\/www\.i-design\.app(\/[^<]*)<\/loc>/g,
  )) {
    if (path === '/tools/website-audit') continue
    const page = path === '/' ? html : readFileSync('dist' + path + '.html', 'utf8')
    assert.doesNotMatch(page, /<a [^>]*href="[^"]*\/tools\/website-audit/, path)
  }
  assert.doesNotMatch(preview, /id="audit"/)
  assert.match(audit, /id="audit"/)
  assert.doesNotMatch(audit, /上線通知|上線通知我|模擬報告/)
})

test('llms.txt lists every insights article in the sitemap', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  const llms = readFileSync('dist/llms.txt', 'utf8')
  const articleUrls = [...sitemap.matchAll(/<loc>(https:\/\/www\.i-design\.app\/insights\/[^<]+)<\/loc>/g)].map(
    (m) => m[1],
  )
  assert.ok(articleUrls.length > 0)
  for (const url of articleUrls) assert.ok(llms.includes('(' + url + ')'), url)
  assert.ok(llms.includes('## 症狀文章'))
})

test('every insights article carries FAQPage structured data', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  const articlePaths = [...sitemap.matchAll(/<loc>https:\/\/www\.i-design\.app(\/insights\/[^<]+)<\/loc>/g)].map(
    (m) => m[1],
  )
  assert.ok(articlePaths.length > 0)
  for (const path of articlePaths) {
    const page = readFileSync('dist' + path + '.html', 'utf8')
    assert.ok(page.includes('"@type":"FAQPage"'), path)
    assert.ok(page.includes('"@type":"Article"'), path)
  }
})
