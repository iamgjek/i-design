import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import worker, { sendEmail } from '../worker/index.js'

const origin = 'https://standby.example.com'
const valid = {
  nickname: '測試',
  reply: 'qa@example.com',
  message: '表單測試',
  source: '/about',
  turnstileToken: 'token',
}
const headers = {
  origin,
  'content-type': 'application/json',
  'cf-connecting-ip': '192.0.2.10',
}
const env = {
  CONTACT_ENABLED: 'true',
  TURNSTILE_SECRET_KEY: 'test-secret',
  RESEND_API_KEY: 'test-key',
  RESEND_TO_EMAIL: 'receiver@example.com',
  RESEND_FROM_EMAIL: 'service@example.com',
  CONTACT_RATE_LIMIT: { limit: async () => ({ success: true }) },
}

function req(data = valid, options = {}) {
  const method = options.method ?? 'POST'
  return new Request(origin + '/api/send-email', {
    method,
    headers: { ...headers, ...options.headers },
    ...(method === 'GET' || method === 'HEAD' ? {} : { body: options.raw ?? JSON.stringify(data) }),
  })
}

test('Cloudflare contact Worker: no real Turnstile or Resend calls', async (t) => {
  const calls = []
  let verification = { success: true, hostname: 'standby.example.com', action: 'consultation' }
  let mailStatus = 200
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options })
    if (url.includes('/siteverify')) return Response.json(verification)
    assert.equal(url, 'https://api.resend.com/emails')
    return Response.json({ id: 'test-id' }, { status: mailStatus })
  })
  async function check(request, status, config = env) {
    const answer = await sendEmail(request, config)
    assert.equal(answer.status, status)
    assert.equal(answer.headers.get('cache-control'), 'no-store')
    assert.equal(answer.headers.get('x-robots-tag'), 'noindex')
    assert.deepEqual(await answer.json(), { success: status === 200 })
    return answer
  }

  await t.test('disabled and misconfigured deployments never send email', async () => {
    await check(req(), 503, {})
    await check(req(), 503, { ...env, TURNSTILE_SECRET_KEY: '' })
    await check(req(), 503, { ...env, CONTACT_RATE_LIMIT: undefined })
    assert.equal(fetchMock.mock.callCount(), 0)
  })
  await t.test(
    'reject cross-origin, untrusted/missing IP, malformed or excessive input',
    async () => {
      for (const [request, code] of [
        [req(valid, { method: 'GET' }), 405],
        [req(valid, { headers: { origin: 'https://other.example' } }), 403],
        [req(valid, { headers: { 'sec-fetch-site': 'cross-site' } }), 403],
        [req(valid, { headers: { 'cf-connecting-ip': '' } }), 403],
        [req(valid, { headers: { 'content-type': 'text/plain' } }), 415],
        [req(valid, { raw: 'x'.repeat(8193) }), 413],
        [req(valid, { headers: { 'content-length': '8193' } }), 413],
        [req(valid, { raw: '{' }), 400],
        [req(null), 400],
        [req({ ...valid, reply: 'injection\r\nBcc: x@example.com' }), 400],
        [req({ ...valid, source: '/unknown' }), 400],
        [req({ ...valid, to: 'attacker@example.com' }), 400],
        [req({ ...valid, turnstileToken: undefined }), 400],
        [req({ ...valid, turnstileToken: 'x'.repeat(2049) }), 400],
      ])
        await check(request, code)
      assert.equal(fetchMock.mock.callCount(), 0)
    },
  )
  await t.test('rate limit is applied before verification or mail delivery', async () => {
    const limited = await check(req(), 429, {
      ...env,
      CONTACT_RATE_LIMIT: {
        limit: async ({ key }) => {
          assert.equal(key, headers['cf-connecting-ip'])
          return { success: false }
        },
      },
    })
    assert.equal(limited.headers.get('retry-after'), '60')
    await check(req(), 503, {
      ...env,
      CONTACT_RATE_LIMIT: {
        limit: async () => {
          throw Error('unavailable')
        },
      },
    })
    assert.equal(fetchMock.mock.callCount(), 0)
  })
  await t.test('verify hostname, action and token before calling Resend', async () => {
    for (const result of [
      { success: false },
      { success: true, hostname: 'other.example', action: 'consultation' },
      { success: true, hostname: 'standby.example.com', action: 'other' },
    ]) {
      verification = result
      await check(req(), 403)
    }
    assert.ok(calls.every(({ url }) => url.includes('/siteverify')))
    verification = { success: true, hostname: 'standby.example.com', action: 'consultation' }
  })
  await t.test(
    'successful mail matches the Vercel protocol and uses the same SHA-256 retry key',
    async () => {
      await check(req(), 200)
      const mail = calls.at(-1)
      const payload = JSON.parse(mail.body)
      assert.equal(payload.reply_to, valid.reply)
      assert.deepEqual(payload.to, ['receiver@example.com'])
      assert.match(payload.subject, /關於 Ian/)
      assert.match(payload.text, /回覆信箱：qa@example.com/)
      assert.ok(payload.html.includes('href="https://www.i-design.app/"'))
      assert.ok(payload.html.includes('https://www.i-design.app/logo-horizontal.png'))
      assert.ok(payload.html.includes('lazy-bean/wave-mail.png'))
      assert.ok(payload.html.includes('寫信給對方'))
      assert.equal(
        mail.headers['Idempotency-Key'],
        'contact/' + createHash('sha256').update(mail.body).digest('hex'),
      )
      assert.equal(JSON.parse(calls.at(-2).body).response, 'token')
      mailStatus = 429
      await check(req(), 429)
      mailStatus = 500
      await check(req(), 502)
      fetchMock.mock.mockImplementation(async () => {
        throw Error('network failure')
      })
      await check(req(), 503)
    },
  )
})

test('routing: unknown APIs return 404; non-API fallback uses static assets', async () => {
  const answer = await worker.fetch(new Request(origin + '/api/unknown'), {})
  assert.equal(answer.status, 404)
  const fallback = await worker.fetch(new Request(origin + '/missing'), {
    ASSETS: { fetch: async () => new Response('404 page', { status: 404 }) },
  })
  assert.equal(fallback.status, 404)
})

test('API headers prevent MIME sniffing and restrict active content', async () => {
  const response = await worker.fetch(new Request(origin + '/api/send-email'), env)
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.match(
    response.headers.get('content-security-policy') ||
      response.headers.get('content-security-policy-report-only'),
    /default-src 'none'/,
  )
})
