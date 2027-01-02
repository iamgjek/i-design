import { checkupLive } from '../shared/checkup-phase.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { publicPage, contactKind, responseTimes, audit, checkLinks } from '../worker/audit.js'
import { reserve, consume, checkup, capacity } from '../worker/checkup.js'

const applicationUrl =
  'https://www.i-design.app/tools/' + (checkupLive ? 'website-checkup' : 'website-audit')
const helpLink = checkupLive ? 'website-checkup#audit' : 'website-checkup#checkup'

function fixture() {
  const sql = new DatabaseSync(':memory:')
  sql.exec(readFileSync(new URL('../worker/checkup.sql', import.meta.url), 'utf8'))
  const db = {
    batch: async (statements) => statements.map((s) => s.run()),
    prepare(query) {
      const statement = sql.prepare(query)
      return {
        first: () => statement.get(),
        run: () => statement.run(),
        bind(...args) {
          return {
            run: () => ({ meta: statement.run(...args) }),
            first: () => statement.get(...args),
          }
        },
      }
    },
  }
  return { sql, env: { CHECKUP_DB: db, TURNSTILE_SECRET_KEY: 'fake' } }
}

test('only public website names without credentials, ports, queries or fragments', () => {
  for (const url of [
    'http://127.0.0.1',
    'http://[::1]',
    'https://localhost',
    'https://server.internal',
    'https://user@example.com',
    'file:///tmp/file',
    'example.com:8080',
    'example.com/?password=foo',
    'example.com/#test',
  ])
    assert.equal(publicPage(url), undefined)
  assert.equal(publicPage('i-design.app').href, 'https://i-design.app/')
})

test('atomic reservations, duplicates, one-time confirmation and expiry', async () => {
  const { sql, env } = fixture()
  const request = (n, ip = n, address = n, site = n) =>
    reserve(env, String(ip), address + '@example.com', new URL('https://example' + site + '.com/'))
  const token = await request(1)
  assert.ok(token)
  assert.equal(await request(1), null)
  assert.ok(await consume(env.CHECKUP_DB, token))
  assert.equal(await consume(env.CHECKUP_DB, token), undefined)
  const expired = await request(2, 1, 1)
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-901')
  assert.equal(await consume(env.CHECKUP_DB, expired), undefined)
  assert.equal(await request(3, 2, 1), null)
  assert.ok(await request(3, 1, 3, 1))
  assert.equal(await request(4, 1), null)
  assert.ok(await request(4, 4, 4, 1))
  assert.equal(await request(5, 5, 5, 1), null)
  for (let n = 5; n <= 20; n++) assert.ok(await request(n))
  assert.equal(await request(21), null)
  sql.close()
})

test('only the exact support mailbox is exempt from request counts, even after cleanup', async (t) => {
  const { sql, env } = fixture()
  t.after(() => sql.close())
  const db = env.CHECKUP_DB
  const apply = (email, ip = 'same', host = 'example.com') =>
    reserve(env, ip, email, new URL('https://' + host))
  for (let i = 0; i < 4; i++) assert.ok(await apply('SERVICE@i-design.app'))
  assert.equal(sql.prepare('SELECT applications FROM checkup_capacity').get().applications, 0)
  assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 0)
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-901')
  await cleanup(db)
  for (let i = 0; i < 3; i++) assert.ok(await apply('client' + i + '@example.com'))
  assert.equal(await apply('other@example.com', 'different'), null)
  assert.equal(await apply('other@example.com', 'same', 'other.com'), null)
  assert.ok(await apply('service@i-design.app'))
  for (let i = 3; i < 20; i++) {
    assert.ok(await apply('user' + i + '@example.com', String(i), 'site' + i + '.com'))
  }
  assert.deepEqual(await capacity(db), { full: true, allowExempt: false })
  assert.equal(await apply('service@i-design.app'), null)
  // Release browser reservations without crossing the Taiwan calendar boundary.
  sql.exec('UPDATE checkup_requests SET used=1, address=NULL, page=NULL')
  assert.deepEqual(await capacity(db), { full: true, allowExempt: true })
  for (const address of [
    'service+tag@i-design.app',
    'service@i-design.app.example',
    'alias@i-design.app',
  ]) {
    assert.equal(await apply(address, 'new', 'new.com'), null)
  }
  const token = await apply('service@i-design.app')
  assert.ok(token)
  assert.equal(await checkup(env, { confirm: token }), 200)
  assert.equal(await checkup(env, { confirm: token }), 'queued')
  assert.equal(sql.prepare('SELECT applications FROM checkup_capacity').get().applications, 20)
  assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 24000)
})

test('support confirmation respects browser availability and cannot be forged by request flags', async (t) => {
  const { sql, env } = fixture()
  t.after(() => sql.close())
  const mail = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'ok' }))
  const fields = {
    email: 'client@example.org',
    url: 'example.org',
    mailbox: 'service',
    exempt: true,
  }
  assert.equal(await checkup(env, fields, 'ip', 'https://www.i-design.app'), 200)
  assert.equal(await checkup(env, fields, 'ip', 'https://www.i-design.app'), 429)
  const request = { email: 'Service@i-design.app', url: 'example.org' }
  assert.equal(await checkup(env, request, 'ip', 'https://www.i-design.app'), 200)
  const message = JSON.parse(mail.mock.calls[1].arguments[1].body)
  assert.deepEqual(message.to, [request.email])
  const confirm = message.text.split('#confirm=')[1].split('\n')[0]
  sql.exec('INSERT INTO checkup_pause VALUES (1,unixepoch()+120)')
  assert.equal(await checkup(env, { confirm }), 'daily_limit')
  assert.equal(sql.prepare('SELECT count(*) AS n FROM checkup_jobs').get().n, 0)
  sql.exec('DELETE FROM checkup_pause')
  // A pending public request already holds 24s. Leave only 23s, then exactly 24s.
  sql.exec("INSERT INTO checkup_jobs(token,browser_ms) VALUES ('other',433000)")
  assert.equal(await checkup(env, { confirm }), 'daily_limit')
  sql.exec("UPDATE checkup_jobs SET browser_ms=432000 WHERE token='other'")
  assert.equal(await checkup(env, { confirm }), 200)
  assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 480000)
  assert.equal(await checkup(env, { confirm }), 'queued')
})

test('verification email only goes to the requested address before any website access', async (t) => {
  const { sql, env } = fixture()
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) })
    return Response.json({ id: 'ok' })
  })
  const fields = { url: 'i-design.app', email: 'test@example.com' }
  assert.equal(await checkup(env, fields, 'ip', 'https://www.i-design.app'), 200)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://api.resend.com/emails')
  assert.deepEqual(calls[0].body.to, [fields.email])
  assert.equal(calls[0].body.bcc, undefined)
  const { html, text } = calls[0].body
  assert.ok(html.includes('href="https://www.i-design.app/"'))
  assert.ok(html.includes('lazy-bean/wave-mail.png'))
  assert.match(
    html,
    /<a class="brand" href="https:\/\/www\.i-design\.app\/"[^>]*><img src="https:\/\/www\.i-design\.app\/logo-horizontal\.png"[^>]*alt="i-design"/,
  )
  assert.ok(!html.includes('✷'))
  assert.match(html, /prefers-color-scheme: dark/)
  assert.doesNotMatch(html, /#fff4de|✳/i)
  assert.ok(html.includes('連結有效 15 分鐘'))
  assert.ok(
    html.includes('href="' + text.split('\n').find((line) => line.includes('#confirm=')) + '"'),
  )
  assert.ok(html.includes('href="' + applicationUrl + '"'))
  assert.match(html, />重新申請免費巡檢/)
  assert.ok(text.endsWith('重新申請免費巡檢　' + applicationUrl))
  assert.ok(!html.includes('再次免費巡檢'))
  assert.ok(calls[0].body.text.includes(applicationUrl + '#confirm='))
  assert.match(calls[0].body.text, /#confirm=[a-f0-9-]{36}/)
  sql.close()
})

test('daily cap blocks new mail, preserves pending confirmations and reopens after expiry', async (t) => {
  const { sql, env } = fixture()
  const mail = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'ok' }))
  const apply = () =>
    checkup(env, { url: 'example.com', email: 'new@example.com' }, 'ip', 'https://www.i-design.app')
  assert.equal(await apply(), 200)
  assert.equal(await apply(), 429)
  let token
  for (let n = 1; n < 20; n++) {
    token = await reserve(
      env,
      String(n),
      n + '@example.com',
      new URL('https://example' + n + '.com'),
    )
    assert.ok(token)
  }
  assert.equal(await apply(), 'daily_limit')
  assert.equal(mail.mock.callCount(), 1)
  assert.ok(await consume(env.CHECKUP_DB, token))
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-87401')
  assert.equal(await apply(), 200)
  assert.equal(mail.mock.callCount(), 2)
  sql.close()
})

import { needsCopy } from '../worker/checkup.js'
import { report } from '../worker/report.js'

test('skip Bcc only for support and configured shared inbox', () => {
  assert.equal(needsCopy('SERVICE@i-design.app'), false)
  assert.equal(needsCopy('Alias@i-design.app', 'alias@i-design.app'), false)
  assert.equal(needsCopy('other@i-design.app', 'alias@i-design.app'), true)
  assert.equal(needsCopy('client@example.com'), true)
})

test('V1.1.1 detects static channels independently of link sampling', () => {
  for (const [href, expected] of [
    ['MAILTO:qa@example.com?subject=hello', 'email'],
    ['tel:+886-2-12345678', 'phone'],
    ['https://lin.ee/abc', 'line'],
    ['https://line.me/R/ti/p/@example', 'line'],
    ['https://line.me/ti/p/abc', 'line'],
    ['https://lin.ee.example.com/abc', undefined],
    ['https://line.me/R/msg/text/?share', undefined],
    ['mailto:broken', undefined],
    ['tel:', undefined],
    ['https://lin.ee/', undefined],
  ])
    assert.equal(contactKind(href), expected, href)
})

test('V1.1.1 counts incomplete checks separately and retains static contact evidence', () => {
  const base = {
    url: 'https://example.com/',
    flags: { title: true, description: true, h1: true },
    meta: { canonical: 'https://example.com/' },
    links: [{ path: '/contact/', status: '正常' }],
    missing: [],
    elapsed: 400,
  }
  for (const flags of [{ email: true, line: true, phone: true }, { emailText: true }]) {
    const { text, html } = report({ ...base, flags: { ...base.flags, ...flags } })
    assert.match(text, /5項通過　0項建議確認　0項需修復　1項未完成/)
    assert.match(text, /01 訪客聯絡方式　已找到/)
    assert.match(text, /04 手機與電腦版面　未完成/)
    assert.match(html, /項未完成/)
    assert.match(text, flags.emailText ? /Email 文字/ : /LINE 連結/)
    if (flags.phone) assert.match(text, /電話 連結/)
    for (const body of [text, html])
      assert.doesNotMatch(body, /六項抽查均通過|客戶找得到你嗎|確認訪客看到的畫面/)
  }
  const unknown = report(base)
  assert.match(unknown.text, /4項通過　0項建議確認　0項需修復　2項未完成/)
  assert.match(unknown.text, /01 訪客聯絡方式　未完成/)
  const mixed = report({
    ...base,
    flags: { email: true, line: true },
    missing: ['Content-Security-Policy'],
    elapsed: 1840,
  })
  assert.match(mixed.text, /2項通過　3項建議確認　0項需修復　1項未完成/)
})

test('report lists real checks and distinguishes unmeasured data', () => {
  const { html, text } = report({
    url: 'https://example.com/',
    flags: { title: true, description: true, canonical: true },
    meta: {
      title: '<img onerror="x">',
      description: '測試摘要',
      canonical: 'https://example.com/',
    },
    links: [{ path: '/faq', status: '找不到頁面' }],
    missing: [],
    elapsed: 930,
  })
  for (const value of [
    'src="https://www.i-design.app/logo-horizontal.png" width="136" alt="i-design"',
    '逐項檢查紀錄',
    '實測 0.93 秒',
    '建議 0.8 秒內',
    '測試摘要',
    '未完成',
    'href="https://example.com/faq"',
    '發現 1 個連結找不到頁面',
    '&lt;img',
    helpLink,
  ])
    assert.ok(html.includes(value), value)
  assert.match(html, /href="https:\/\/example\.com\/">example\.com\/<\/a>/)
  assert.doesNotMatch(html, /網站巡檢報告　／|#fff4de|✳/i)
  assert.ok(!html.includes('<img onerror'))
  assert.ok(text.includes('06 資安基本檢查'))
})

import { processNext } from '../worker/queue.js'
import { cleanup, full } from '../worker/checkup.js'
async function queued(t) {
  const { sql, env } = fixture()
  t.after(() => sql.close())
  const token = await reserve(env, '1', 'demo@example.com', new URL('https://example.com/'))
  assert.equal(await checkup(env, { confirm: token }), 200)
  assert.equal(await checkup(env, { confirm: token }), 'queued')
  const job = () => sql.prepare('select * from checkup_jobs').get()
  const views = [375, 1440].map((width) => ({
    width,
    scroll: width,
    anchors: [['#contact', true]],
    email: true,
    cta: { label: '聯絡', width: 120, height: 40, clear: true },
  }))
  const close = t.mock.fn()
  const script = t.mock.fn(async () =>
    Response.json(
      { result: views },
      { headers: { 'cf-browser-session-id': 'mock', 'X-Browser-Ms-Used': '4321' } },
    ),
  )
  Object.assign(env, {
    CONTACT_ENABLED: 'true',
    RESEND_API_KEY: 'test',
    RESEND_FROM_EMAIL: 'test@example.com',
    BROWSER: { script, closeSession: close },
  })
  const tick = () =>
    processNext(env, async () => ({
      url: 'https://example.com/',
      links: [],
      flags: {},
      missing: [],
      elapsed: 300,
    }))
  return { sql, env, script, close, tick, job }
}
test('reservation transfers once, queue survives cleanup and delivery retries reuse HTML and key', async (t) => {
  const { sql, env, script, close, tick, job } = await queued(t)
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push(options)
    return calls.length === 1 ? new Response('', { status: 503 }) : Response.json({ id: 'ok' })
  })
  assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 24000)
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-1200')
  await cleanup(env.CHECKUP_DB)
  await tick()
  assert.equal(job().state, 'layout')
  await Promise.all([tick(), tick()])
  assert.equal(job().state, 'ready')
  assert.equal(job().browser_ms, 4321)
  assert.equal(close.mock.callCount(), 1)
  await tick()
  assert.equal(job().state, 'sending')
  sql.exec('UPDATE checkup_jobs SET available=0')
  await tick()
  assert.equal(job().state, 'sent')
  assert.equal(job().result, null)
  assert.equal(sql.prepare('select address from checkup_requests').get().address, null)
  assert.equal(script.mock.callCount(), 1)
  assert.equal(calls.length, 2)
  assert.equal(calls[0].body, calls[1].body)
  assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key'])
  const payload = JSON.parse(calls[0].body)
  assert.deepEqual(payload.bcc, ['service@i-design.app'])
  for (const label of ['375 px', '1440 px', '中心未遮擋', 'Email 連結', '#contact', '項通過'])
    assert.ok(payload.html.includes(label), label)
})
test('480 second hold, external daily exhaustion and recovery', async (t) => {
  const { sql, env, script, tick } = await queued(t)
  const apply = () => reserve(env, 'other', 'other@test.com', new URL('https://other.com/'))
  sql.exec(
    "INSERT INTO checkup_jobs(token,state,started,browser_ms) VALUES ('past','sent',unixepoch()-120,456000)",
  )
  assert.equal(await full(env.CHECKUP_DB), true)
  assert.equal(await apply(), null)
  sql.exec("UPDATE checkup_jobs SET started=unixepoch()-86401 WHERE token='past'")
  assert.equal(await full(env.CHECKUP_DB), false)
  await tick()
  script.mock.mockImplementation(async () =>
    Response.json({ message: 'Browser time limit exceeded for today' }, { status: 429 }),
  )
  await tick()
  assert.equal(await full(env.CHECKUP_DB), true)
  assert.equal(await apply(), null)
  sql.exec('UPDATE checkup_pause SET until_time=0')
  assert.ok(await apply())
})
test('temporary 429 requeues without double booking', async (t) => {
  const { sql, script, tick, job } = await queued(t)
  await tick()
  script.mock.mockImplementationOnce(async () => Response.json({ retryAfter: 20 }, { status: 429 }))
  await tick()
  assert.equal(job().state, 'layout')
  await tick()
  assert.equal(script.mock.callCount(), 1)
  sql.exec('UPDATE checkup_jobs SET available=0,started=unixepoch()-35')
  sql.exec(
    "INSERT INTO checkup_jobs(token,state,started,browser_ms) VALUES ('other','sent',unixepoch()-120,456000)",
  )
  await tick()
  assert.equal(job().state, 'ready')
  assert.equal(script.mock.callCount(), 2)
})

test('V1.1 separates contact evidence, indexing directives, layout and security', () => {
  const base = {
    url: 'https://example.com/',
    flags: { form: true, title: true, description: true, reportOnly: true },
    meta: { canonical: 'https://example.com/' },
    links: [],
    missing: ['Content-Security-Policy'],
    elapsed: 200,
  }
  const views = [375, 1440].map((width) => ({
    width,
    scroll: width,
    forms: 1,
    h1: true,
    anchors: [],
    images: 1,
    noindex: true,
    cta: { label: '聯絡', clear: true, width: 16, height: 20 },
  }))
  const { text, html } = report({ ...base, views })
  assert.match(text, /01 訪客聯絡方式　待確認/)
  assert.match(text, /搜尋可能找不到這一頁/)
  assert.match(text, /尺寸偏小/)
  assert.match(text, /僅觀察模式/)
  assert.match(html, /from=checkup#contact/)
  const fixed = report({
    ...base,
    missing: [],
    views: views.map((v) => ({ ...v, inquiry: { button: true, disabled: true, required: true } })),
  })
  assert.match(fixed.text, /送出按鈕目前停用/)
  assert.match(fixed.text, /06 資安基本檢查　正常/)
  assert.match(fixed.text, /04 手機與電腦版面　待確認/)
})

test('daily queue runs 20 independent reports, splits links, and refuses application 21', async (t) => {
  const { sql, env } = fixture()
  t.after(() => sql.close())
  const seen = new Set()
  const views = [375, 1440].map((width) => ({
    width,
    scroll: width,
    anchors: [],
    email: true,
    h1: true,
    cta: { label: '聯絡', width: 80, height: 40, clear: true },
  }))
  const script = t.mock.fn(async () =>
    Response.json(
      { result: views },
      { headers: { 'cf-browser-session-id': 'fixture', 'X-Browser-Ms-Used': '5800' } },
    ),
  )
  Object.assign(env, {
    CONTACT_ENABLED: 'true',
    RESEND_API_KEY: 'fixture',
    RESEND_FROM_EMAIL: 'test@example.com',
    BROWSER: { script, closeSession: async () => {} },
  })
  mockParser(t)
  globalThis.HTMLRewriter.prototype.on = function (selector, handler) {
    if (selector === 'a[href]') {
      for (const href of [
        '/contact',
        '/products',
        '/about',
        '/blog',
        '/pricing',
        'https://wrong.example.com/',
        'mailto:a@example.com',
      ]) {
        handler.element({
          getAttribute: (key) => (key === 'href' ? href : null),
          onEndTag: () => {},
        })
      }
    }
    return this
  }
  const requests = t.mock.method(globalThis, 'fetch', async (url, { method }) => {
    assert.notEqual(new URL(url).hostname, 'wrong.example.com')
    return method === 'HEAD'
      ? new Response(null)
      : new Response('<body>Hello</body>', { headers: { 'content-type': 'text/html' } })
  })
  const apply = (i) =>
    reserve(
      env,
      String(i),
      'user' + i + '@example.com',
      new URL('https://site' + i + '.example.com/'),
    )
  for (let i = 0; i < 20; i++) {
    const token = await apply(i)
    assert.ok(token)
    assert.equal(await checkup(env, { confirm: token }), 200)
  }
  assert.equal(await apply(20), null)
  assert.equal(await full(env.CHECKUP_DB), true)
  const tick = () =>
    processNext(env, undefined, async (_, address, token, msg) => {
      assert.match(msg.html, /\/contact/)
      const num = address.match(/user(\d+)@/)[1]
      assert.ok(msg.subject.includes('site' + num + '.example.com'))
      assert.ok(!seen.has(token))
      seen.add(token)
    })
  for (let i = 0; i < 140; i++) {
    // Advance each simulated cron minute, retaining all rolling reservations.
    sql.exec(
      'UPDATE checkup_jobs SET queued=queued-60,started=started-60,available=max(0,available-60);UPDATE checkup_requests SET created=created-60',
    )
    if (i % 15 === 0) await cleanup(env.CHECKUP_DB)
    await tick()
  }
  assert.equal(seen.size, 20)
  assert.equal(script.mock.callCount(), 20)
  assert.equal(requests.mock.calls.filter((c) => c.arguments[1].method === 'HEAD').length, 100)
  assert.equal(requests.mock.callCount(), 160)
  assert.equal(
    sql
      .prepare(
        'SELECT count(*) n FROM checkup_requests WHERE address IS NOT NULL OR page IS NOT NULL',
      )
      .get().n,
    0,
  )
  assert.equal(
    sql
      .prepare(
        "select count(*) n from checkup_jobs where state='sent' and sends=1 and result is null",
      )
      .get().n,
    20,
  )
  sql.exec('UPDATE checkup_requests SET created=created+8400')
  assert.equal(await apply(21), null)
})

test('speed samples share the entry URL, ignore failed responses and stop at throttling', async (t) => {
  const url = new URL('https://example.org/')
  const statuses = [200, 200, 503, 200, 429]
  const fetcher = t.mock.method(globalThis, 'fetch', async (href, options) => {
    assert.equal(href, url.href)
    assert.equal(options.method, 'GET')
    return new Response('ok', {
      status: statuses.shift(),
      headers: { 'content-type': 'text/html' },
    })
  })
  const times = [0, 800, 900, 1000, 0, 250, 300, 1300, 0, 100]
  const run = () => responseTimes(url, url, 5000, () => times.shift())
  assert.deepEqual(await run(), { samples: [5000, 800, 100], elapsed: 800 })
  assert.deepEqual(await run(), { samples: [5000, 1000], elapsed: 3000 })
  assert.deepEqual(await run(), { samples: [5000], elapsed: null })
  assert.equal(fetcher.mock.callCount(), 5)
})

test('report explains CTA position and specific layout issues independently of response speed', () => {
  const base = {
    url: 'https://example.org/',
    flags: { email: true },
    missing: [],
    links: [],
    elapsed: 800,
    samples: [5000, 800, 100],
  }
  const view = { width: 375, scroll: 375, anchors: [] }
  const desktop = { ...view, width: 1440, scroll: 1440, placement: 'below' }
  const views = [{ ...view, placement: 'menu' }, desktop]
  const ok = report({ ...base, views })
  for (const body of [ok.html, ok.text]) {
    assert.match(body, /收合選單/)
    assert.match(body, /首屏下方/)
    assert.match(body, /中位數 0.80 秒/)
    assert.doesNotMatch(body, /建議複測/)
  }
  assert.match(ok.text, /04 手機與電腦版面　抽查通過/)
  const unknown = report({ ...base, views: [view, desktop], elapsed: null, samples: [5000] })
  assert.match(unknown.text, /已找到聯絡方式，但未辨識到聯絡按鈕/)
  assert.match(unknown.text, /05 上線與速度　未完成/)
  assert.doesNotMatch(unknown.text, /訪客可能需要等待|實測 0.00/)
  const problem = report({
    ...base,
    views: [
      { ...view, cta: { label: '聯絡', width: 36, height: 19, clear: false, disabled: true } },
      desktop,
    ],
    elapsed: 801,
    samples: [801, 300, 1302],
  })
  assert.match(problem.text, /手機「聯絡」待確認.*36 × 19.*遮住.*停用.*尺寸偏小/)
  assert.match(problem.text, /05 上線與速度　接近目標/)
  const escaped = report({
    ...base,
    views: [
      { ...view, cta: { label: '<b>聯絡</b>', width: 24, height: 24, clear: false } },
      desktop,
    ],
  })
  assert.doesNotMatch(escaped.html, /<b>聯絡<\/b>/)
  assert.match(escaped.html, /&lt;b&gt;聯絡/)
})

test('extra samples reject changed destinations and timeouts without losing page data', async (t) => {
  const page = new URL('https://example.org/')
  let calls = 0
  t.mock.method(globalThis, 'fetch', async () => {
    calls++
    if (calls === 1) return Response.redirect('https://example.org/other')
    if (calls === 2) return new Response('other', { headers: { 'content-type': 'text/html' } })
    throw new DOMException('timeout', 'TimeoutError')
  })
  assert.deepEqual(await responseTimes(page, page, 740), { elapsed: null, samples: [740] })
  assert.equal(calls, 3)
})

test('layout summary names the device and distinguishes overflow, images and the 24 px boundary', () => {
  const view = {
    width: 375,
    scroll: 375,
    anchors: [],
    cta: { label: '聯絡', width: 24, height: 24, clear: true },
  }
  const desktop = { ...view, width: 1440, scroll: 1440 }
  const run = (extra) =>
    report({
      url: 'https://example.org/',
      flags: { email: true },
      links: [],
      missing: [],
      elapsed: 500,
      views: [{ ...view, ...extra }, desktop],
    }).text
  assert.match(run({}), /04 手機與電腦版面　抽查通過/)
  assert.match(run({ cta: { ...view.cta, height: 23 } }), /手機「聯絡」待確認.*尺寸偏小/)
  assert.match(run({ scroll: 410 }), /手機 · 375 px超出螢幕.*410 px/)
  assert.match(run({ images: 2 }), /手機圖片顯示待確認.*2 張圖片載入失敗/)
})

import { layout } from '../worker/browser.js'
import { runInNewContext } from 'node:vm'

test('one page, two independent measurements with bounded navigation and isolated errors', async () => {
  const url = 'https://example.org/'
  for (const failure of ['none', 'timeout', 'measure', 'viewport']) {
    let width,
      loads = 0
    const page = {
      route: async () => {},
      setViewportSize: async (size) => {
        width = size.width
        if (width === 1440 && failure === 'viewport') throw Error('private data')
      },
      goto: async (href, options) => {
        if (href === 'about:blank') return
        loads++
        assert.equal(href, url)
        assert.ok(options.timeout > 0 && options.timeout <= 10000)
        if (width === 375 && failure === 'timeout')
          throw new DOMException('expired', 'TimeoutError')
        return { ok: () => true }
      },
      url: () => url,
      waitForTimeout: async () => {},
      evaluate: async () => {
        if (width === 1440 && failure === 'measure') throw Error('private data')
        return { width, scroll: width, anchors: [], placement: 'menu' }
      },
    }
    const output = await layout(
      {
        script: async (source, options) => {
          assert.equal(options.timeout, 18000)
          const probe = runInNewContext('(' + source + ')', { URL, setTimeout, clearTimeout })
          return Response.json({ result: await probe({ page }) })
        },
      },
      url,
    )
    assert.equal(loads, failure === 'timeout' ? 2 : 1)
    assert.deepEqual(
      output.views.map((v) => v.width),
      failure === 'none' ? [375, 1440] : failure === 'timeout' ? [1440] : [375],
    )
    assert.deepEqual(
      output.devices.map((d) => d.reason),
      failure === 'none'
        ? [null, null]
        : failure === 'timeout'
          ? ['timeout', null]
          : [null, 'browser'],
    )
    assert.ok(output.devices.every((d) => Number.isInteger(d.ms)))
    assert.doesNotMatch(JSON.stringify(output), /private data/)
  }
})

test('a partial result survives the queue and reports only measured evidence in both formats', async (t) => {
  const { script, tick, job, env } = await queued(t)
  await tick()
  script.mock.mockImplementationOnce(async () =>
    Response.json(
      {
        result: [
          { width: 375, stage: 'navigation', reason: 'timeout', ms: 10000 },
          {
            width: 1440,
            stage: 'measure',
            ms: 2030,
            scroll: 1440,
            email: true,
            anchors: [['#contact', true]],
            cta: { label: '聯絡', width: 82, height: 34, clear: true },
          },
        ],
      },
      { headers: { 'cf-browser-session-id': 'mock', 'X-Browser-Ms-Used': '12650' } },
    ),
  )
  await tick()
  assert.equal(job().browser_ms, 12650)
  const saved = JSON.parse(job().result)
  assert.equal(saved.views.length, 1)
  assert.equal(saved.devices[0].stage, 'navigation')
  let message
  await processNext(env, undefined, async (_env, _address, _id, payload) => {
    message = payload
  })
  assert.equal(job().state, 'sent')
  assert.equal(job().result, null)
  for (const body of [message.html, message.text]) {
    for (const label of [
      '網頁載入逾時',
      '10000 ms',
      '2030 ms',
      '已完成 1/2',
      '中心未遮擋',
      'Email 連結',
    ])
      assert.ok(body.includes(label), label)
    assert.doesNotMatch(body, /抽查通過|六項抽查均通過/)
  }
  assert.match(message.text, /04 手機與電腦版面　未完成/)
  assert.match(message.text, /1項未完成/)
  assert.equal(script.mock.callCount(), 1)
})

test('daily exhaustion, sustained contention and provider exceptions retain static results', async (t) => {
  for (const [kind, reason, ms] of [
    ['quota', '瀏覽器今日額度已用完', 0],
    ['busy', '瀏覽器資源暫時不足', 0],
    ['browser', '瀏覽器未能完成檢測', 24000],
  ]) {
    const { script, tick, job } = await queued(t)
    await tick()
    script.mock.mockImplementationOnce(async () => {
      if (kind === 'browser') throw Error('private data')
      return Response.json(
        kind === 'quota'
          ? { message: 'Browser time limit exceeded for today' }
          : { retryAfter: 301 },
        { status: 429 },
      )
    })
    await tick()
    assert.equal(job().state, 'ready')
    assert.equal(job().browser_ms, ms)
    const data = JSON.parse(job().result)
    const { text, html } = report(data)
    assert.ok(text.includes(reason) && html.includes(reason))
    assert.match(text, /05 上線與速度　正常/)
    assert.doesNotMatch(text, /private data/)
  }
})

test('close failure keeps the full hold and does not discard successful views or log private data', async (t) => {
  const { tick, job, close } = await queued(t)
  const events = t.mock.method(console, 'log', () => {})
  close.mock.mockImplementation(() => {
    throw Error('private data')
  })
  await tick()
  await tick()
  assert.equal(job().browser_ms, 24000)
  assert.equal(JSON.parse(job().result).views.length, 2)
  const logs = events.mock.calls.map((c) => c.arguments)
  assert.deepEqual(
    logs
      .filter(([label]) => label === 'checkup_stage')
      .map(([, stage, ms]) => [stage, Number.isInteger(ms) && ms >= 0]),
    [
      ['reading', true],
      ['running', true],
    ],
  )
  assert.match(JSON.stringify(logs), /checkup_browser_close_failed/)
  assert.doesNotMatch(JSON.stringify(logs), /private data|example.com|https:|@/)
})

test('V1.1.4 uses the unrounded median for speed status, totals and both mail formats', () => {
  const base = {
    url: 'https://example.com/',
    flags: { email: true, title: true, description: true },
    meta: { canonical: 'https://example.com/' },
    links: [{ path: '/contact/', status: '正常' }],
    missing: [],
    views: [375, 1440].map((width) => ({
      width,
      scroll: width,
      h1: true,
      placement: 'menu',
      anchors: [],
    })),
  }
  for (const [elapsed, status, samples] of [
    [800, '正常', [900, 800, 100]],
    [800.5, '接近目標', [800, 801]],
    [801, '接近目標', [400, 801, 1580]],
    [847, '接近目標', [2271, 847, 169]],
    [1000, '接近目標', [2000, 1000, 99]],
    [1000.5, '建議複測', [1000, 1001]],
    [1001, '建議複測', [2000, 1001, 98]],
    [null, '未完成', [2000]],
  ]) {
    const { html, text } = report({ ...base, elapsed, samples })
    const slow = status === '建議複測'
    const incomplete = elapsed === null
    const passed = slow || incomplete ? 5 : 6
    assert.ok(text.includes('05 上線與速度　' + status))
    assert.ok(
      text.includes(
        passed +
          '項通過　' +
          Number(slow) +
          '項建議確認　0項需修復　' +
          Number(incomplete) +
          '項未完成',
      ),
    )
    assert.ok(html.includes('>' + passed + '</b><br>項通過'))
    for (const body of [html, text]) {
      assert.equal(body.includes('訪客可能需要等待'), slow)
      assert.equal(body.includes('本次六項抽查均通過'), passed === 6)
      assert.equal(body.includes('本次略高於目標'), status === '接近目標')
      if (elapsed === 847) assert.match(body, /2.271 秒、0.847 秒、0.169 秒.*中位數 0.847 秒/)
      if (elapsed % 1) assert.ok(body.includes(elapsed / 1000 + ' 秒'))
    }
  }
})

test('V1.1.5 replays show coarse progress without creating another job', async (t) => {
  const { sql, env } = fixture()
  t.after(() => sql.close())
  const confirm = await reserve(env, '1', 'demo@example.com', new URL('https://example.com/'))
  const replay = () => checkup(env, { confirm })
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-901')
  assert.equal(await replay(), 410)
  sql.exec('UPDATE checkup_requests SET created=unixepoch()')
  assert.equal(await replay(), 200)
  sql.exec('UPDATE checkup_requests SET created=unixepoch()-901,address=NULL,page=NULL')
  for (const [internal, expected] of Object.entries({
    queued: 'queued',
    reading: 'processing',
    parse: 'processing',
    sample: 'processing',
    checking: 'processing',
    running: 'processing',
    ready: 'processing',
    sending: 'processing',
    sent: 'sent',
    failed: 'failed',
    unavailable: 'failed',
  })) {
    sql.prepare('UPDATE checkup_jobs SET state=?').run(internal)
    assert.equal(await replay(), expected)
  }
  assert.equal(sql.prepare('SELECT count(*) n FROM checkup_jobs').get().n, 1)
  sql.exec('DELETE FROM checkup_jobs')
  assert.equal(await replay(), 'used')
  assert.equal(await checkup(env, { confirm: crypto.randomUUID() }), 410)
})

test('V1.1.5 static contact fallback reads only one page, reports source and isolates metadata', async (t) => {
  const previous = globalThis.HTMLRewriter
  t.after(() => {
    if (previous) globalThis.HTMLRewriter = previous
    else delete globalThis.HTMLRewriter
  })
  // Feed the same element and text events as HTMLRewriter, without a live network.
  globalThis.HTMLRewriter = class {
    handlers = {}
    on(selector, handler) {
      this.handlers[selector] = handler
      return this
    }
    transform(response) {
      return {
        arrayBuffer: async () => {
          const body = await response.text()
          for (const [href, label] of JSON.parse(body)) {
            let end
            const a = this.handlers['a[href]']
            a.element({
              getAttribute: (key) => (key === 'href' ? href : null),
              onEndTag: (fn) => {
                end = fn
              },
            })
            a.text({ text: label })
            end?.()
          }
        },
      }
    }
  }
  const page = new URL('https://example.com/')
  const calls = []
  let home = [
    ['/news', 'News'],
    ['/hello', '聯絡我們'],
    ['/contactme/', 'Contact Me'],
  ]
  let redirect = false
  t.mock.method(globalThis, 'fetch', async (url, { method }) => {
    calls.push([new URL(url).pathname, method])
    if (method === 'HEAD') return new Response(null)
    if (redirect && url !== page.href) return Response.redirect('https://www.example.com/contact')
    const data =
      url === page.href
        ? home
        : [
            ['mailto:private@example.com', 'Email'],
            ['tel:12345678', 'Call'],
            ['https://lin.ee/demo', 'LINE'],
            ['/next', 'Contact'],
          ]
    return new Response(JSON.stringify(data), { headers: { 'content-type': 'text/html' } })
  })
  const base = await audit(page)
  calls.length = 0
  base.links = await checkLinks(base)
  assert.deepEqual(calls, [
    ['/hello', 'GET'],
    ['/contactme/', 'HEAD'],
    ['/news', 'HEAD'],
  ])
  assert.deepEqual(base.links[0].contact.channels, ['email', 'phone', 'line'])
  assert.equal(base.flags.email, undefined)
  for (const output of [report(base).html, report(base).text]) {
    assert.match(output, /聯絡頁 \/hello/)
    assert.doesNotMatch(output, /private@example|12345678|lin\.ee/)
  }
  redirect = true
  calls.length = 0
  const failed = await checkLinks(base)
  assert.equal(failed[0].contactFailed, true)
  assert.equal(calls.length, 3)
  assert.match(report({ ...base, links: failed }).text, /聯絡頁未能完成/)
  home = [
    ['/contactme/', 'more'],
    ['mailto:a@example.com', 'Email'],
  ]
  const found = await audit(page)
  assert.equal(found.contactTarget, 'https://example.com/contactme/')
  calls.length = 0
  await checkLinks(found)
  assert.deepEqual(calls, [['/contactme/', 'HEAD']])
})

test('V1.1.5 advice follows individual missing SEO and security evidence in both formats', () => {
  const url = 'https://example.com/'
  const base = {
    url,
    links: [],
    flags: {},
    missing: ['Strict-Transport-Security', 'Content-Security-Policy', 'X-Content-Type-Options'],
  }
  for (const format of ['html', 'text']) {
    const output = report(base)[format]
    for (const phrase of [
      '請用 H1',
      '請在 title',
      '請在 meta description',
      '設定 canonical',
      '啟用 HSTS',
      'CSP 觀察模式',
      '設定 nosniff',
    ])
      assert.ok(output.includes(phrase), phrase)
    assert.match(report({ ...base, flags: { reportOnly: true } })[format], /檢視觀察報告/)
    const ok = report({
      ...base,
      flags: { title: true, h1: true, description: true },
      meta: { canonical: url, title: 'demo', description: 'demo' },
      missing: [],
    })[format]
    assert.doesNotMatch(
      ok,
      /請用 H1|請在 title|請在 meta description|設定 canonical|啟用 HSTS|CSP 觀察模式|設定 nosniff/,
    )
  }
})

import { responseFailure, retryDelay, unavailable } from '../worker/read-failure.js'

function mockParser(t, fail = false) {
  const previous = globalThis.HTMLRewriter
  t.after(() => {
    if (previous) globalThis.HTMLRewriter = previous
    else delete globalThis.HTMLRewriter
  })
  globalThis.HTMLRewriter = class {
    on() {
      return this
    }
    transform(response) {
      if (fail) throw Error('private parser details')
      return response
    }
  }
}

test('read retries share one job, one browser reservation and the three homepage samples', async (t) => {
  const { env, job, sql, script, tick } = await queued(t)
  mockParser(t)
  let attempt = 0
  const fetchPage = t.mock.method(globalThis, 'fetch', async () => {
    attempt++
    if (attempt === 1) throw new TypeError('private network error')
    if (attempt === 2) return new Response(null, { status: 503 })
    return new Response('<html>ok</html>', { headers: { 'content-type': 'text/html' } })
  })
  for (const [n, delay] of [
    [1, 60],
    [2, 120],
  ]) {
    const now = sql.prepare('SELECT unixepoch() AS now').get().now
    await Promise.all([processNext(env), processNext(env)])
    assert.equal(job().state, 'queued')
    assert.ok(job().available >= now + delay)
    assert.equal(job().attempts, 0)
    assert.equal(job().sends, 0)
    assert.deepEqual(JSON.parse(job().result), { retries: n })
    assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 24000)
    await processNext(env)
    assert.equal(fetchPage.mock.callCount(), n)
    sql.exec('UPDATE checkup_jobs SET available=0')
  }
  await processNext(env)
  assert.equal(job().state, 'layout')
  assert.equal(fetchPage.mock.callCount(), 3)
  const data = JSON.parse(job().result)
  assert.equal(data.samples.length, 1)
  assert.equal(data.elapsed, null)
  await tick()
  assert.equal(script.mock.callCount(), 1)
  const send = t.mock.fn()
  await processNext(env, audit, send)
  assert.equal(job().state, 'sent')
  assert.equal(send.mock.callCount(), 1)
  assert.equal(send.mock.calls[0].arguments[4], true)
  assert.match(send.mock.calls[0].arguments[3].text, /不足兩次/)
  assert.equal(sql.prepare('SELECT count(*) n FROM checkup_jobs').get().n, 1)
})

test('timeouts stop after three reads, release the hold and send one private, idempotent notice', async (t) => {
  const { env, sql, job, script } = await queued(t)
  const logs = t.mock.method(console, 'log', () => {})
  const requests = []
  const read = t.mock.method(globalThis, 'fetch', async (url, opts) => {
    if (url === 'https://api.resend.com/emails') {
      requests.push(opts)
      return requests.length === 1
        ? new Response(null, { status: 503 })
        : Response.json({ id: 'ok' })
    }
    throw new DOMException('https://private.example.com/ secret@example.com', 'TimeoutError')
  })
  for (let i = 0; i < 3; i++) {
    sql.exec('UPDATE checkup_jobs SET available=0')
    await processNext(env)
  }
  assert.equal(read.mock.callCount(), 3)
  assert.equal(job().state, 'ready')
  assert.deepEqual(JSON.parse(job().result), { readFailure: 'timeout', retries: 2 })
  assert.equal(job().browser_ms, 0)
  assert.equal(sql.prepare('SELECT allocated FROM checkup_capacity').get().allocated, 0)
  assert.equal(script.mock.callCount(), 0)
  await processNext(env)
  assert.equal(job().state, 'sending')
  sql.exec('UPDATE checkup_jobs SET available=0')
  await processNext(env)
  assert.equal(requests.length, 2)
  assert.equal(requests[0].body, requests[1].body)
  assert.equal(requests[0].headers['Idempotency-Key'], requests[1].headers['Idempotency-Key'])
  const payload = JSON.parse(requests[0].body)
  assert.equal(payload.bcc, undefined)
  assert.deepEqual(payload.to, ['demo@example.com'])
  for (const format of [payload.html, payload.text]) {
    assert.match(format, /已自動重試 2 次/)
    assert.match(format, /讀取網頁逾時/)
    assert.match(format, /無痕視窗/)
    assert.ok(format.includes(applicationUrl))
    assert.match(format, /受檢網域　example\.com/)
    assert.doesNotMatch(format, /@example|private\.|https:\/\/example|#confirm|明天再來/)
  }
  assert.match(payload.html, /logo-horizontal.png/)
  const events = logs.mock.calls.map((c) => c.arguments)
  assert.deepEqual(
    events.filter(([key]) => key === 'checkup_read_failed').map((e) => e.slice(1)),
    [
      ['timeout', 0, 60],
      ['timeout', 1, 120],
      ['timeout', 2, 0],
    ],
  )
  assert.doesNotMatch(JSON.stringify(events), /example.com|@|https:|secret/)
  assert.equal(job().state, 'unavailable')
  assert.equal(job().result, null)
  assert.equal(
    sql
      .prepare(
        'SELECT count(*) n FROM checkup_requests WHERE page IS NOT NULL OR address IS NOT NULL',
      )
      .get().n,
    0,
  )
})

test('terminal failures do not retry or blame an unreachable website for service errors', async (t) => {
  mockParser(t, true)
  const html = { 'content-type': 'text/html' }
  const cases = [
    [() => new Response(null, { status: 403 }), 'access', '無須關閉防護'],
    [
      () => new Response('challenge', { headers: { 'cf-mitigated': 'challenge' } }),
      'access',
      '無須關閉防護',
    ],
    [() => new Response(null, { status: 404 }), 'missing', '確認頁面已發布'],
    [() => Response.redirect('https://other.example.org/'), 'redirect', '轉址'],
    [
      () => new Response(null, { status: 302, headers: { location: 'https://[' } }),
      'redirect',
      '轉址',
    ],
    [
      () => new Response('x', { headers: { ...html, 'content-length': '524289' } }),
      'size',
      '512 KiB',
    ],
    [() => new Response('x'.repeat(524289), { headers: html }), 'size', '512 KiB'],
    [() => new Response('oops'), 'format', '一般網頁'],
    [() => new Response('', { headers: html }), 'format', '一般網頁'],
    [() => new Response('x', { headers: html }), 'parse', '協助確認'],
    [() => new Response(null, { status: 400 }), 'http', 'HTTP'],
    [
      () => new Response(null, { status: 429, headers: { 'retry-after': '600' } }),
      'busy',
      '降低請求頻率',
    ],
  ]
  let respond
  t.mock.method(globalThis, 'fetch', async () => respond())
  for (const [response, code, advice] of cases) {
    const { env, job, script } = await queued(t)
    let calls = 0
    respond = () => {
      calls++
      return response()
    }
    await processNext(env)
    const needsBody = job().state === 'parse'
    if (needsBody) await processNext(env)
    assert.equal(calls, needsBody ? 2 : 1)
    assert.equal(job().state, 'ready', code)
    assert.deepEqual(JSON.parse(job().result), { readFailure: code, retries: 0 })
    const send = t.mock.fn()
    await processNext(env, audit, send)
    assert.equal(job().state, 'unavailable')
    assert.equal(script.mock.callCount(), 0)
    const message = send.mock.calls[0].arguments[3]
    for (const format of [message.text, message.html]) {
      assert.ok(format.includes(advice), code)
      assert.doesNotMatch(format, /已自動重試|private parser|other.example.org/)
    }
  }
})

test('Retry-After dates and seconds are respected without unbounded queue waits', () => {
  const fail = (status, value) =>
    responseFailure(new Response(null, { status, headers: { 'retry-after': value } }))
  assert.equal(retryDelay(fail(429, '90'), 0), 90)
  assert.equal(retryDelay(fail(503, '30'), 1), 120)
  assert.equal(retryDelay(fail(503, '301'), 0), 0)
  const date = new Date(Date.now() + 180000).toUTCString()
  assert.ok(retryDelay(fail(429, date), 0) >= 179)
  assert.equal(retryDelay(fail(408, '0'), 2), 0)
  assert.equal(retryDelay(fail(403, '60'), 0), 0)
  assert.equal(retryDelay(fail(502, 'invalid'), 0), 60)
})

test('unexpected errors, interrupted jobs and legacy empty results use the service notice', async (t) => {
  for (const state of ['queued', 'reading', 'ready']) {
    const { env, job, sql } = await queued(t)
    sql.prepare('UPDATE checkup_jobs SET state=?').run(state)
    const send = t.mock.fn()
    if (state === 'queued') {
      await processNext(
        env,
        async () => {
          throw Error('private failure')
        },
        send,
      )
      assert.equal(job().state, 'ready')
    }
    await processNext(env, audit, send)
    assert.equal(job().state, 'unavailable')
    const message = send.mock.calls[0].arguments[3]
    assert.match(message.text, /巡檢服務未能完成讀取/)
    assert.doesNotMatch(message.html, /private failure/)
    assert.equal(job().sends, 1)
  }
  assert.match(unavailable('2026-12-31', 'unknown').text, /巡檢服務/)
})

test('read history survives notification without retaining addresses, paths or server details', async (t) => {
  const { env, sql, job } = await queued(t)
  sql.exec("UPDATE checkup_requests SET page='https://www.example.com/private'")
  const log = t.mock.method(console, 'log', () => {})
  let n = 0
  t.mock.method(globalThis, 'fetch', async () => {
    if (++n === 1) return Response.redirect('https://example.com/path')
    if (n === 3) throw new TypeError('private')
    return new Response(null, {
      status: n === 2 ? 502 : 503,
      headers: { server: n === 2 ? 'Apache/secret' : 'private.example.com' },
    })
  })
  for (let i = 0; i < 3; i++) {
    sql.exec('UPDATE checkup_jobs SET available=0')
    await processNext(env)
  }
  const send = t.mock.fn()
  await processNext(env, audit, send)
  assert.equal(job().state, 'unavailable')
  const mail = send.mock.calls[0].arguments[3]
  for (const value of [mail.subject, mail.text, mail.html]) {
    assert.match(value, /www\.example\.com/)
    assert.doesNotMatch(value, /private|\/path|secret/)
  }
  const rows = sql.prepare('SELECT events FROM checkup_reads ORDER BY rowid').all()
  const events = rows.flatMap((r) => JSON.parse(r.events))
  assert.deepEqual(
    events.map((e) => [e.index, e.hop, e.status, e.stage, e.failure, e.server ?? null]),
    [
      [1, 0, 302, 'redirect', null, null],
      [1, 1, 502, 'headers', 'server', 'apache'],
      [2, 0, null, 'fetch', 'network', null],
      [3, 0, 503, 'headers', 'server', 'unknown'],
    ],
  )
  assert.ok(events.every((e) => e.kind === 'page' && Number.isInteger(e.ms) && e.ms >= 0))
  assert.doesNotMatch(
    JSON.stringify([rows, log.mock.calls.map((c) => c.arguments)]),
    /example|private|secret|https:|@|\/path/,
  )
  sql.exec('UPDATE checkup_jobs SET started=unixepoch()-87401')
  await cleanup(env.CHECKUP_DB)
  assert.equal(sql.prepare('SELECT count(*) n FROM checkup_reads').get().n, 0)
})

test('distinguish body, parser, redirect, sample, contact and HEAD outcomes', async (t) => {
  const page = new URL('https://example.com/')
  const events = []
  const html = (body) => new Response(body, { headers: { 'content-type': 'text/html' } })
  mockParser(t, true)
  const responses = [
    html(
      new ReadableStream({
        start(c) {
          c.error(new DOMException('private', 'TimeoutError'))
        },
      }),
    ),
    html('broken'),
    Response.redirect('https://other.example.org/'),
    html('ok'),
    new Response(null, { status: 429 }),
    new Response(null, { status: 404 }),
    html('bad'),
  ]
  t.mock.method(globalThis, 'fetch', async () => responses.shift())
  for (const code of ['timeout', 'parse', 'redirect'])
    await assert.rejects(audit(page, 0, events), { code })
  await responseTimes(page, page, 1, Date.now, 0, events)
  await checkLinks(
    {
      url: page.href,
      targets: [page.href + 'a', page.href + 'contact'],
      contactTarget: page.href + 'contact',
    },
    events,
  )
  assert.deepEqual(
    events.map((e) => [e.kind, e.status, e.stage, e.failure]),
    [
      ['page', 200, 'body', 'timeout'],
      ['page', 200, 'parse', 'parse'],
      ['page', 302, 'redirect', 'redirect'],
      ['sample', 200, 'complete', null],
      ['sample', 429, 'headers', 'busy'],
      ['link', 404, 'headers', 'missing'],
      ['contact', 200, 'parse', 'parse'],
    ],
  )
})

test('missing diagnostics table cannot prevent delivery or cause another read', async (t) => {
  const { env, sql, job } = await queued(t)
  sql.exec('DROP TABLE checkup_reads')
  const log = t.mock.method(console, 'error', () => {})
  const request = t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(null, { status: 403 }),
  )
  const send = t.mock.fn()
  await processNext(env)
  await processNext(env, audit, send)
  assert.equal(job().state, 'unavailable')
  assert.equal(request.mock.callCount(), 1)
  assert.equal(send.mock.callCount(), 1)
  assert.equal(log.mock.calls[0].arguments[0], 'checkup_reads_write_failed')
})

test('identify the checker on all static requests including redirects and retries', async (t) => {
  mockParser(t)
  const calls = []
  const page = new URL('https://example.com/')
  const target = 'https://example.com/home'
  t.mock.method(globalThis, 'fetch', async (url, { headers, method }) => {
    const agent = new Headers(headers).get('User-Agent')
    calls.push([method, agent])
    if (!agent) return new Response(null, { status: 500 })
    if (url === page.href) return Response.redirect(target)
    if (method === 'HEAD') return new Response(null)
    return new Response('<html>ok</html>', { headers: { 'content-type': 'text/html' } })
  })
  const result = await audit(page)
  assert.equal(result.samples.length, 3)
  await audit(page, 2)
  await checkLinks({
    ...result,
    targets: [target + '/contact', target + '/info'],
    contactTarget: target + '/contact',
  })
  assert.equal(calls.length, 10)
  assert.equal(calls.filter(([method]) => method === 'HEAD').length, 1)
  assert.ok(
    calls.every(
      ([, agent]) =>
        agent === 'i-design-Checkup/1.0 (+https://www.i-design.app/tools/website-audit)',
    ),
  )
})

test('consultation invitation follows evidence and keeps the pilot out of completed reports', () => {
  const url = 'https://example.org/'
  const base = {
    url,
    flags: { email: true, title: true, description: true, h1: true },
    meta: { title: '範例', description: '範例網站', canonical: url },
    views: [375, 1440].map((width) => ({
      width,
      scroll: width,
      h1: true,
      placement: 'below',
      anchors: [],
    })),
    links: [{ path: '/about', status: '正常' }],
    missing: [],
    elapsed: 400,
    samples: [390, 400, 410],
  }
  for (const [change, title] of [
    [{}, '六項都通過'],
    [{ missing: ['Content-Security-Policy'] }, '這一項會影響訪客嗎'],
    [
      { missing: ['Content-Security-Policy'], elapsed: 1500, samples: [1400, 1500, 1600] },
      '這 2 項',
    ],
    [{ views: [] }, '還沒測完'],
    [
      {
        views: [],
        missing: ['Content-Security-Policy'],
        links: [{ path: '/404', status: '找不到頁面' }],
      },
      '哪些失效連結要先修',
    ],
  ]) {
    const { html, text } = report({ ...base, ...change })
    for (const body of [html, text]) {
      assert.ok(body.includes(title), title)
      assert.match(body, /免費聊 30 分鐘/)
      assert.match(body, /直接回覆這封信/)
      assert.ok(body.includes(helpLink))
      assert.match(body, /https:\/\/line.me\/R\/ti\/p\/@421apuag/)
      assert.doesNotMatch(body, /website-audit|再次免費巡檢/)
    }
    assert.match(html, /class="action" href="https:\/\/line.me\/R\/ti\/p\/@421apuag"/)
    assert.match(html, /lazy-bean\/wave-mail.png/)
  }
  for (const code of ['access', 'timeout', 'service']) {
    const { html, text } = unavailable('2026-12-31', code, 1, 'example.org')
    for (const body of [html, text]) {
      assert.match(body, /巡檢沒完成/)
      assert.match(body, /無法判定網站是否正常/)
      assert.match(body, /免費聊 30 分鐘/)
      assert.ok(body.includes(code === 'access' ? 'website-checklist' : applicationUrl))
    }
  }
})

test('separate probe, parse and sample ticks never persist HTML or reset the GET budget', async (t) => {
  const { env, job } = await queued(t)
  mockParser(t)
  const calls = t.mock.method(
    globalThis,
    'fetch',
    async () =>
      new Response('<body>raw-private-marker</body>', { headers: { 'content-type': 'text/html' } }),
  )
  for (const [i, state] of ['parse', 'sample', 'layout'].entries()) {
    await Promise.all([processNext(env), processNext(env)])
    assert.equal(job().state, state)
    assert.equal(calls.mock.callCount(), i + 1)
    assert.doesNotMatch(job().result, /raw-private-marker/)
  }
  assert.equal(JSON.parse(job().result).samples.length, 3)
})

test('failed parse request uses only the last remaining GET and retains the first timing', async (t) => {
  const { env, job, sql } = await queued(t)
  mockParser(t)
  let n = 0
  t.mock.method(globalThis, 'fetch', async () =>
    ++n === 2
      ? new Response(null, { status: 503 })
      : new Response('ok', { headers: { 'content-type': 'text/html' } }),
  )
  await processNext(env)
  await processNext(env)
  assert.equal(job().state, 'queued')
  sql.exec('UPDATE checkup_jobs SET available=0')
  await processNext(env)
  assert.equal(job().state, 'layout')
  assert.equal(n, 3)
  assert.equal(JSON.parse(job().result).samples.length, 2)
})

test('different destinations cannot mix observations and incomplete reads cannot send reports', async (t) => {
  const { env, job } = await queued(t)
  mockParser(t)
  let n = 0
  t.mock.method(globalThis, 'fetch', async () =>
    ++n === 2
      ? Response.redirect('https://example.com/new')
      : new Response('ok', { headers: { 'content-type': 'text/html' } }),
  )
  await processNext(env)
  await processNext(env)
  assert.equal(job().state, 'ready')
  assert.equal(JSON.parse(job().result).readFailure, 'redirect')
  assert.equal(job().browser_ms, 0)
})

test('cleanup clears stalled verified jobs after three hours', async (t) => {
  const { env, sql } = await queued(t)
  sql.exec(
    'UPDATE checkup_requests SET created=unixepoch()-11000;UPDATE checkup_jobs SET queued=unixepoch()-10801',
  )
  await cleanup(env.CHECKUP_DB)
  assert.deepEqual(
    [...Object.values(sql.prepare('SELECT page,address FROM checkup_requests').get())],
    [null, null],
  )
})
