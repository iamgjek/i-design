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
function checkIndex(response, path) {
  if (production) {
    if (path === '404') return
    assert.equal(response.headers.get('x-i-design-origin'), 'cloudflare-production', path)
    assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex|none/i, path)
    return
  }
  assert.match(
    response.headers.get('x-robots-tag') || '',
    /\bnoindex\b/i,
    path + ' should be noindex',
  )
}
const seenNonces = new Set()
function checkSecurity(response, html, path) {
  const headers = response.headers
  assert.equal(headers.get('x-content-type-options'), 'nosniff', path)
  assert.match(headers.get('strict-transport-security') || '', /^max-age=31536000$/, path)
  const header = process.argv.includes('--report-only')
    ? 'content-security-policy-report-only'
    : 'content-security-policy'
  const policy = headers.get(header) || ''
  assert.ok(
    !headers.has(
      header.endsWith('only') ? 'content-security-policy' : 'content-security-policy-report-only',
    ),
    path,
  )
  const nonce = policy.match(/'nonce-([a-zA-Z0-9+/]{24})'/)?.[1]
  assert.ok(nonce && !seenNonces.has(nonce), path + ' fresh nonce')
  seenNonces.add(nonce)
  assert.doesNotMatch(policy, /script-src[^;]*'unsafe-(inline|eval)'/)
  assert.match(policy, /script-src-attr 'none'/)
  for (const id of ['ga4', 'clarity-tag'])
    assert.ok(html.includes('id="' + id + '" nonce="' + nonce + '"'), path + ' ' + id)
  assert.doesNotMatch(html, /\sonload="/i)
}
async function checkPage(path) {
  const response = await request(path)
  assert.equal(response.status, 200, path)
  checkIndex(response, path)
  const html = await response.text()
  if (production) {
    checkSecurity(response, html, path)
    if (path === '/tools/website-audit') assert.match(html, /id="audit"/)
    else assert.doesNotMatch(html, /<a [^>]*href="[^"]*\/tools\/website-audit/, path)
    if (path === '/tools/website-checkup') assert.match(html, /上線通知我/)
  }
  if (production)
    assert.doesNotMatch(
      html,
      /<meta[^>]+name="(?:robots|googlebot)"[^>]*content="[^"]*(?:noindex|none)/i,
    )
  assert.ok(
    html.includes('href="https://www.i-design.app' + path + '" rel="canonical"'),
    path + ' canonical',
  )
  assert.match(html, /<script[^>]*type="application\/ld\+json"/, path + ' structured data')
  assert.match(html, /<main\b/, path + ' prerendered content')
}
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
for (const [path, location, status] of [
  ['/contact', '/#contact', 301],
  ['/index.html', '/', 308],
  ['/about.html', '/about', 308],
  ['/about/', '/about', 308],
  ['/portfolio?utm_source=standby', '/about?utm_source=standby', 308],
  ['/ai-website-checkup', '/tools/website-checklist', 301],
]) {
  const response = await request(path)
  assert.equal(response.status, status, path)
  assert.equal(
    new URL(response.headers.get('location'), base).href,
    new URL(location, base).href,
    path,
  )
  await response.body?.cancel()
}
const missing = await request('/missing/standby-check')
assert.equal(missing.status, 404)
checkIndex(missing, '404')
for (const [path, options, status] of [
  ['/api/send-email', {}, 405],
  ['/api/missing', {}, 404],
  [
    '/api/send-email',
    {
      method: 'POST',
      headers: { origin: 'https://other.example', 'content-type': 'application/json' },
      body: '{}',
    },
    403,
  ],
]) {
  const response = await request(path, options)
  assert.equal(response.status, status, path)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { success: false })
}
// No token and no valid contact data. This can never send mail, even after enablement.
const blocked = await request('/api/send-email', {
  method: 'POST',
  headers: { origin: base.origin, 'content-type': 'application/json' },
  body: '{}',
})
assert.ok(
  [400, 403, 429, 503].includes(blocked.status),
  'Expected safe rejection, got ' + blocked.status,
)
assert.deepEqual(await blocked.json(), { success: false })
console.log(
  (production ? 'Cloudflare production passed: ' : 'Cloudflare standby passed: ') +
    urls.length +
    ' sitemap URLs, indexing, redirects, 404 and contact safeguards',
)
