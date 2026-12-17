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
