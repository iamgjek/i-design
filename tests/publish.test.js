import test from 'node:test'
import assert from 'node:assert/strict'
import { fingerprint } from '../scripts/page-state.mjs'
import { plan, publish } from '../scripts/publish-seo.mjs'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const root = 'https://www.i-design.app/'
test('semantic comparison ignores navigation, CSS and JS but retains article changes', () => {
  const doc =
    '<nav>A</nav><main class="red"><a href="/a">Read</a></main><script src="a.js"></script>'
  assert.equal(
    fingerprint(doc),
    fingerprint(doc.replace('red', 'blue').replace('a.js', 'b.js').replace('A', 'B')),
  )
  for (const [a, b] of [
    ['Read', 'More'],
    ['/a', '/b'],
  ])
    assert.notEqual(fingerprint(doc), fingerprint(doc.replace(a, b)))
  const old = { '/': { hash: 'a' } }
  assert.deepEqual(plan(old, old), { urls: [], resubmit: false })
  assert.deepEqual(plan(old, { '/': { hash: 'b' } }), { urls: [root], resubmit: false })
  assert.deepEqual(plan({ ...old, '/gone': {} }, { ...old, '/new': {} }), {
    urls: [root + 'new', root + 'gone'],
    resubmit: true,
  })
})
test('deployment verifies production and only submits once, with independent provider state', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'seo-')),
    cwd = process.cwd(),
    fetch = globalThis.fetch
  t.after(() => {
    globalThis.fetch = fetch
    process.chdir(cwd)
    rmSync(dir, { recursive: true, force: true })
  })
  process.chdir(dir)
  for (const name of ['scripts', 'dist', '.seo-cache']) mkdirSync(name)
  const old = { '/': { hash: 'a' } },
    pages = { ...old, '/new': { hash: 'b' } }
  writeFileSync('.seo-cache/state.json', JSON.stringify({ index: old, google: old, bing: old }))
  writeFileSync('scripts/pages.json', JSON.stringify(pages))
  writeFileSync('dist/sitemap.xml', 'xml')
  const key = '63a0e386ce7084a5c32c2e7e4b6cd27c'
  writeFileSync('dist/' + key + '.txt', key)
  const calls = []
  Object.assign(process.env, {
    GITHUB_EVENT_NAME: 'deployment_status',
    GITHUB_STEP_SUMMARY: 'report',
    GSC_ENABLED: 'false',
    GSC_TOKEN: 'unused',
    BING_KEY: '',
  })
  globalThis.fetch = async (url, opts) => {
    if (url === root + 'sitemap.xml') return new Response('xml')
    if (url === root + 'robots.txt') return new Response('Sitemap: ' + root + 'sitemap.xml')
    calls.push([url, opts])
    return new Response('{}')
  }
  await publish()
  assert.equal(calls.length, 1)
  assert.deepEqual(JSON.parse(calls[0][1].body).urlList, [root + 'new'])
  assert.match(readFileSync('report', 'utf8'), /未設定 API/)
  assert.match(readFileSync('report', 'utf8'), /Google — 選用功能未啟用/)
  process.env.BING_KEY = 'mock'
  await publish()
  assert.equal(calls.length, 2)
  assert.equal(JSON.parse(calls[1][1].body).feedUrl, root + 'sitemap.xml')
  Object.assign(process.env, { GSC_ENABLED: 'true', GSC_TOKEN: 'mock' })
  await publish()
  await publish()
  assert.equal(calls.length, 3)
  assert.equal(calls[2][1].method, 'PUT')
})
