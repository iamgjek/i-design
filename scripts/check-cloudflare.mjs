import { siteChecks } from './site-assertions.mjs'
// Read-only smoke test. Never submits a valid consultation or a real email.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const base = new URL(process.argv[2] || 'http://127.0.0.1:8787')
assert.ok(
  ['https:', 'http:'].includes(base.protocol) &&
    base.pathname === '/' &&
    !base.search &&
    !base.hash,
)
assert.ok(base.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(base.hostname))
const production = process.argv.includes('--production')
if (production) assert.ok(['www.i-design.app', '127.0.0.1'].includes(base.hostname))
else assert.notEqual(base.hostname, 'www.i-design.app')
assert.notEqual(base.hostname, 'i-design.app', 'Only test the standby here')
const quick = process.argv.includes('--quick')
const state = JSON.parse(await readFile('scripts/pages.json', 'utf8'))
async function request(path, options = {}) {
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
    ...options,
    headers: {
      'User-Agent': 'i-design-deployment-check/1.0 (+https://www.i-design.app/)',
      Accept: path.endsWith('.xml') ? 'application/xml,text/xml' : '*/*',
      ...options.headers,
    },
  })
  if (response.status === 403 && !path.startsWith('/api/')) {
    console.error(
      'Access denied',
      path,
      'ray',
      response.headers.get('cf-ray'),
      'mitigation',
      response.headers.get('cf-mitigated'),
      'type',
      response.headers.get('content-type'),
    )
  }
  return response
}
const { checkIndex, checkPage, checkRoutes } = siteChecks({
  base,
  request,
  production,
  reportOnly: process.argv.includes('--report-only'),
})
const sitemap = await request('/sitemap.xml')
assert.equal(sitemap.status, 200)
checkIndex(sitemap, '/sitemap.xml')
const urls = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), ([, raw]) => {
  const url = new URL(raw)
  assert.equal(url.origin, 'https://www.i-design.app')
  return url.pathname
})
assert.ok(urls.length > 0)
if (production) {
  assert.ok(urls.includes('/tools/website-audit'))
  const check = await request('/api/checkup')
  assert.equal(check.status, 405, 'Checkup API must be deployed and POST-only')
  assert.equal(check.headers.get('x-content-type-options'), 'nosniff')
}
if (!quick) assert.deepEqual([...urls].sort(), Object.keys(state).sort())
for (const path of quick ? ['/', '/about', '/tools/website-checklist'] : urls) await checkPage(path)
const robots = await request('/robots.txt')
assert.equal(robots.status, 200)
assert.match(await robots.text(), /Sitemap: https:\/\/www\.i-design\.app\/sitemap\.xml/)
await checkRoutes()
console.log(
  (production ? 'Cloudflare production passed: ' : 'Cloudflare standby passed: ') +
    urls.length +
    ' sitemap URLs, indexing, redirects, 404 and contact safeguards',
)
