import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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
    const context = {
      location: { hostname },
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
    if (!['www.i-design.app', 'i-design.app'].includes(hostname)) {
      assert.equal(scripts.length, 0)
      assert.equal(context.dataLayer, undefined)
      continue
    }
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
