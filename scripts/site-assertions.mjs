import { checkupLive } from '../shared/checkup-phase.js'
import assert from 'node:assert/strict'
export function siteChecks({ base, request, production, reportOnly = false }) {
  const seenNonces = new Set()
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

  function checkSecurity(response, html, path) {
    const headers = response.headers
    assert.equal(headers.get('x-content-type-options'), 'nosniff', path)
    assert.match(headers.get('strict-transport-security') || '', /^max-age=31536000$/, path)
    const header = reportOnly ? 'content-security-policy-report-only' : 'content-security-policy'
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
      if (path === '/tools/website-checkup')
        assert.match(html, checkupLive ? /id="audit"/ : /上線通知我/)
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

  async function checkRoutes() {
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
  }
  return { checkIndex, checkPage, checkRoutes, seenNonces }
}
