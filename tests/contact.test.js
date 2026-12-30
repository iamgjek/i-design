import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import sendEmail from '../api/send-email.js'

const valid = { nickname: '小林', reply: 'qa+1@example.com', message: '網站諮詢\n第二行 ☕' }
const headers = {
  host: 'localhost',
  origin: 'http://localhost',
  'content-type': 'application/json',
}
let nextIp = 0

async function request(data, options = {}) {
  const req = Readable.from([Buffer.from(options.raw ?? JSON.stringify(data))])
  req.headers = { ...headers, ...options.headers }
  req.socket = { remoteAddress: options.ip ?? String(++nextIp) }
  req.method = options.method ?? 'POST'
  if (options.parsed) req.body = data
  const res = {
    setHeader() {},
    end(body) {
      this.body = JSON.parse(body)
    },
  }
  await sendEmail(req, res)
  assert.deepEqual(res.body, { success: res.statusCode === 200 })
  return res.statusCode
}

test('contact API with no real mail', async (t) => {
  delete process.env.VERCEL
  process.env.RESEND_API_KEY = 'test-key'
  process.env.RESEND_TO_EMAIL = 'team@example.com'
  process.env.RESEND_FROM_EMAIL = 'sender@example.com'
  const calls = []
  const mail = t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options })
    return Response.json({ id: 'test-id' })
  })

  await t.test(
    'reject malformed, oversized, cross-site and non-JSON requests before sending',
    async () => {
      for (const [options, code] of [
        [{ method: 'GET' }, 405],
        [{ raw: '{' }, 400],
        [{ headers: { origin: 'https://other.example' } }, 403],
        [{ headers: { origin: undefined } }, 403],
        [{ headers: { 'sec-fetch-site': 'cross-site' } }, 403],
        [{ headers: { 'content-type': 'text/plain' } }, 415],
        [{ headers: { 'content-length': '4097' } }, 413],
        [{ raw: 'x'.repeat(4097) }, 413],
      ])
        assert.equal(await request(valid, options), code)
      assert.equal(mail.mock.callCount(), 0)
    },
  )

  await t.test('reject invalid fields, header injection and destination overrides', async () => {
    for (const input of [
      null,
      [],
      {},
      'bad',
      ...[
        { nickname: '   ' },
        { nickname: '小'.repeat(41) },
        { message: '字'.repeat(401) },
        { reply: 'a'.repeat(60) + '@' + 'b'.repeat(56) + '.com' },
        { website: '127.0.0.1' },
        { website: '192.168.1.1' },
        { message: '\u0000' },
        { message: {} },
        { website: 'javascript:alert(1)' },
        { website: 'ftp://example.com' },
        { website: 'not-a-url' },
        { website: 'example.com?key=123' },
        { website: 'example.com#top' },
        { website: 'user@example.com' },
        { website: 'https://example.com/?key=123' },
        { website: 'https://a:b@example.com' },
        { tool: 'Excel', issue: '網站部署上線' },
        { issue: 'invalid' },
        { device: '手機\ncc' },
        { nickname: 1 },
        { nickname: 'a\r\nb' },
        { reply: 'me@example.org\r\nBcc: other@example.com' },
        { reply: 'a@localhost' },
        { reply: '', lineId: 'bad\nID' },
        { reply: '', lineId: 'bad@id' },
        { lineId: 'both' },
        { reply: '', lineId: '' },
        { reply: 'a..b@example.com' },
        { reply: 'a@-abc.com' },
        { reply: ['a@example.com'] },
        { to: 'other@example.com' },
        { subject: 'other' },
        { source: '/unknown' },
        { source: '/about?email=example' },
        { source: '/faq\r\nBcc: test@example.com' },
        { source: '__proto__' },
        { source: ['/'] },
        { source: null },
      ].map((fields) => ({ ...valid, ...fields })),
    ]) {
      assert.equal(await request(input, { parsed: true }), 400)
    }
    assert.equal(mail.mock.callCount(), 0)
  })

  await t.test('blank optional fields and a pasted @ LINE ID are accepted', async () => {
    assert.equal(
      await request({ ...valid, message: '   ', website: ' \u200b' }, { parsed: true }),
      200,
    )
    assert.equal(await request({ nickname: '測試', lineId: '@qa_9.b' }, { parsed: true }), 200)
    assert.ok(JSON.parse(calls.at(-1).body).text.includes('LINE ID：qa_9.b'))
  })

  await t.test(
    'accept exact limits, send escaped HTML and plain text and reuse retry key',
    async () => {
      const data = {
        nickname: '名'.repeat(40),
        reply: 'a'.repeat(60) + '@' + 'b'.repeat(55) + '.com',
        message: '<b>ok</b>'.padEnd(400, '字'),
      }
      const start = calls.length
      assert.equal(await request(data), 200)
      assert.equal(await request(data, { parsed: true }), 200)
      const payload = JSON.parse(calls[start].body)
      assert.equal(calls[start].url, 'https://api.resend.com/emails')
      assert.equal(payload.reply_to, data.reply)
      assert.deepEqual(payload.to, ['team@example.com'])
      assert.ok(payload.html.includes('href="https://www.i-design.app/"'))
      assert.ok(payload.html.includes('https://www.i-design.app/logo-horizontal.png'))
      assert.ok(payload.html.includes('lazy-bean/wave-mail.png'))
      assert.ok(payload.html.includes('寫信給對方'))
      assert.ok(payload.html.includes('&lt;b&gt;ok&lt;/b&gt;'))
      assert.ok(!payload.html.includes('<b>ok</b>'))
      assert.ok(payload.text.endsWith(data.message))
      assert.ok(calls[start].headers['Idempotency-Key'])
      assert.equal(
        calls[start].headers['Idempotency-Key'],
        calls[start + 1].headers['Idempotency-Key'],
      )
    },
  )

  await t.test(
    'LINE inquiries include the website and summary without an email reply header',
    async () => {
      const data = {
        nickname: '測試',
        lineId: 'qa_9.b',
        issue: '詢價不漏接',
        website: 'example.com',
        tool: 'Excel',
        checklist: '網站自查：已確認 1 / 8。',
      }
      assert.equal(await request(data), 200)
      const payload = JSON.parse(calls.at(-1).body)
      assert.ok(!('reply_to' in payload))
      assert.ok(payload.html.includes('用 LINE 聯絡對方'))
      assert.ok(!payload.html.includes('mailto:'))
      for (const field of ['LINE ID：qa_9.b', '公開網址：https://example.com', data.checklist])
        assert.ok(payload.text.includes(field))
    },
  )

  await t.test('sixth request from one IP is limited', async () => {
    const before = mail.mock.callCount()
    for (let i = 0; i < 6; i++) {
      assert.equal(await request(valid, { ip: 'same' }), i < 5 ? 200 : 429)
    }
    assert.equal(mail.mock.callCount() - before, 5)
  })

  await t.test('email label comes from the approved source list', async () => {
    assert.equal(await request({ ...valid, source: '/ai-automation' }), 200)
    const payload = JSON.parse(calls.at(-1).body)
    assert.match(payload.subject, /AI 流程自動化/)
    assert.match(payload.text, /AI 流程自動化/)
    assert.equal(
      await request({
        ...valid,
        source: '/website-deployment',
        issue: '網站部署上線',
        website: 'example.com',
        device: '手機',
        message: '',
      }),
      200,
    )
    const body = JSON.parse(calls.at(-1).body).text
    assert.match(body, /需求：網站部署上線/)
    assert.ok(body.includes('公開網址：https://example.com') && body.includes('裝置：手機'))
  })

  await t.test('configuration, upstream errors and timeouts never expose diagnostics', async () => {
    delete process.env.RESEND_API_KEY
    assert.equal(await request(valid), 503)
    process.env.RESEND_API_KEY = 'test-key'
    for (const [status, expected] of [
      [200, 502],
      [403, 502],
      [429, 429],
      [500, 502],
    ]) {
      mail.mock.mockImplementation(async () => Response.json({ error: 'private' }, { status }))
      assert.equal(await request(valid), expected)
    }
    mail.mock.mockImplementation(async () => {
      throw new Error('timeout')
    })
    assert.equal(await request(valid), 502)
  })
})
