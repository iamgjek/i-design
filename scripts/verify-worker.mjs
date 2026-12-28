// Fixed production assertions only. No caller-supplied destination, headers or body.
import { siteChecks } from './site-assertions.mjs'
import { redirects } from './redirect-cases.mjs'
import assert from 'node:assert/strict'
import { timingSafeEqual, createHash } from 'node:crypto'
const base = new URL('https://www.i-design.app/')
const hash = (data) => createHash('sha256').update(data).digest('hex')
const publicRequest = (path, options = {}) =>
  fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(12000), ...options })
export default {
  async scheduled(event, env) {
    // Public checks run independently of the Actions client and only on demand.
    const asked = Number(await env.CHECK_RESULTS.get('requested'))
    if (!asked) return
    const last = await env.CHECK_RESULTS.get('redirects', 'json')
    if (last && last.time >= asked) return
    const time = Date.now()
    try {
      for (const [from, status, target] of redirects) {
        const res = await publicRequest(from)
        await res.body?.cancel()
        assert.equal(res.status, status, from)
        const loc = res.headers.get('location')
        if (target) assert.ok([target].flat().includes(new URL(loc, from).href), from)
        else assert.equal(loc, null)
      }

      await env.CHECK_RESULTS.put('redirects', JSON.stringify({ ok: true, time }), {
        expirationTtl: 300,
      })
    } catch (e) {
      await env.CHECK_RESULTS.put(
        'redirects',
        JSON.stringify({
          ok: false,
          time,
          code: e.code || e.name,
          status: typeof e.actual === 'number' ? e.actual : undefined,
        }),
        { expirationTtl: 300 },
      )
    }
  },
  async fetch(req, env) {
    const auth = req.headers.get('Authorization') || ''
    if (
      !env.CHECK_TOKEN ||
      req.method !== 'POST' ||
      !timingSafeEqual(Buffer.from(hash(auth)), Buffer.from(hash('Bearer ' + env.CHECK_TOKEN)))
    )
      return new Response(null, { status: 404 })
    const request = (path, options = {}) =>
      env.SITE.fetch(new URL(path, base).href, { redirect: 'manual', ...options })
    const op = new URL(req.url).pathname.slice(1)
    const { checkIndex, checkPage, checkRoutes, seenNonces } = siteChecks({
      base,
      request,
      production: true,
    })
    let paths
    try {
      if (op === 'discovery' || /^page-\d{1,3}$/.test(op)) {
        const map = await request('/sitemap.xml')
        assert.equal(map.status, 200)
        checkIndex(map, '/sitemap.xml')
        const xml = (await map.text()).trim()
        const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, raw]) => {
          const u = new URL(raw)
          assert.equal(u.origin, base.origin)
          assert.ok(
            /^\/[a-z0-9/-]*$/.test(u.pathname) &&
              !u.pathname.startsWith('//') &&
              !u.pathname.startsWith('/api/'),
          )
          return u.pathname
        })
        paths = urls.sort()
        assert.ok(paths.includes('/tools/website-audit'))
        if (op === 'discovery') {
          const robots = await request('/robots.txt')
          assert.equal(robots.status, 200)
          assert.ok((await robots.text()).includes('Sitemap: ' + base + 'sitemap.xml'))
          return Response.json({ ok: true, digest: hash(xml), count: urls.length })
        }
      }
      if (op === 'routes') {
        const check = await request('/api/checkup')
        assert.equal(check.status, 405)
        assert.equal(check.headers.get('x-content-type-options'), 'nosniff')
        await checkRoutes()
      } else if (op === 'redirects') {
        const last = await env.CHECK_RESULTS.get('redirects', 'json')
        if (!last || Date.now() - last.time > 180000) {
          await env.CHECK_RESULTS.put('requested', String(Date.now()), { expirationTtl: 300 })
          return Response.json({ pending: true }, { status: 202 })
        }
        return Response.json(last, { status: last.ok ? 200 : 502 })
      } else if (/^page-\d{1,3}$/.test(op)) {
        const path = paths[Number(op.slice(5))]
        if (!path) return new Response(null, { status: 404 })
        await checkPage(path)
        return Response.json({
          ok: true,
          pathHash: hash(path),
          nonceHash: hash([...seenNonces][0]),
        })
      } else return new Response(null, { status: 404 })
      return Response.json({ ok: true })
    } catch (e) {
      console.error('Check failed', op, e.name)
      return Response.json(
        {
          ok: false,
          op,
          code: e.code || e.name,
          status: typeof e.actual === 'number' ? e.actual : undefined,
        },
        { status: 502 },
      )
    }
  },
}
