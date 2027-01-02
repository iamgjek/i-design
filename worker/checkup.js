import { applyPath } from '../shared/checkup-phase.js'
import { publicPage, site } from './audit.js'
import { mailLayout, support } from '../shared/mail-layout.js'

async function hash(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((n) => n.toString(16).padStart(2, '0')).join('')
}

// Some internal addresses already receive mail forwarded from support.
export function needsCopy(address, alias) {
  const mailbox = address.toLowerCase()
  return mailbox !== support && mailbox !== alias?.trim().toLowerCase()
}

export async function deliver(env, address, id, message, copy = false) {
  const payload = { from: env.RESEND_FROM_EMAIL, to: [address], reply_to: support, ...message }
  if (copy && needsCopy(address, env.CHECKUP_SUPPORT_ALIAS)) payload.bcc = [support]
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'checkup/' + id,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
    redirect: 'manual',
  })
  if (!response.ok || !(await response.json()).id) throw Error('delivery')
}

export async function capacity(db) {
  const { paused, applications, allocated } = await db
    .prepare('SELECT paused, applications, allocated FROM checkup_capacity')
    .first()
  const unavailable = !!paused || allocated + 24000 > 480000
  return {
    full: unavailable || applications >= 20,
    allowExempt: !unavailable && applications >= 20,
  }
}

export async function full(db) {
  return (await capacity(db)).full
}

export async function cleanup(db) {
  await db.batch([
    db.prepare('DELETE FROM checkup_jobs WHERE coalesce(started,queued)<=unixepoch()-87400'),
    db.prepare('DELETE FROM checkup_requests WHERE created<=unixepoch()-87400'),
    db.prepare(
      // 20 full jobs at 7 ticks each can exceed two hours. Count from
      // confirmation only for live jobs. finish() still clears immediately.
      `UPDATE checkup_requests SET address=NULL,page=NULL
       WHERE address IS NOT NULL AND created<=unixepoch()-900 AND
       (used!=2 OR (created<=unixepoch()-7200 AND NOT EXISTS (
         SELECT 1 FROM checkup_jobs j WHERE j.token=checkup_requests.token
         AND j.queued>unixepoch()-10800 AND j.state NOT IN ('sent','failed','unavailable')
       )))`,
    ),
  ])
}

export async function reserve(env, ip, address, page) {
  const token = crypto.randomUUID()
  const digest = (value) => hash(env.TURNSTILE_SECRET_KEY + '|' + value)
  const fields = await Promise.all([
    hash(token),
    digest(ip),
    address.toLowerCase() === support ? 'service' : digest(address.toLowerCase()),
    digest(site(page)),
  ])
  const { meta } = await env.CHECKUP_DB.prepare(
    'INSERT INTO checkup_requests(token,ip,mailbox,domain,address,page) VALUES (?,?,?,?,?,?)',
  )
    .bind(...fields, address, page.href)
    .run()
  return meta.changes === 1 ? token : null
}

export async function consume(db, token) {
  return db
    .prepare(
      // Check capacity and enqueue in one statement. A refused token stays usable until expiry.
      `UPDATE checkup_requests SET used=CASE
         WHEN mailbox='service' AND (SELECT paused OR allocated+24000>480000 FROM checkup_capacity)
         THEN 0 ELSE 2 END
       WHERE token=? AND used=0 AND created>unixepoch()-900 RETURNING used,address,page`,
    )
    .bind(await hash(token))
    .first()
}

export async function checkup(env, data, ip, origin) {
  if (data.confirm !== undefined) {
    if (typeof data.confirm !== 'string' || !/^[a-f0-9-]{36}$/.test(data.confirm)) return 400
    const record = await consume(env.CHECKUP_DB, data.confirm)
    if (!record) {
      // Only expose coarse progress to a holder of the original confirmation token.
      const previous = await env.CHECKUP_DB.prepare(
        'SELECT r.used,j.state FROM checkup_requests r LEFT JOIN checkup_jobs j ON j.token=r.token WHERE r.token=?',
      )
        .bind(await hash(data.confirm))
        .first()
      if (!previous?.used) return 410
      if (previous.state === 'queued') return 'queued'
      if (previous.state === 'sent') return 'sent'
      if (['failed', 'unavailable'].includes(previous.state)) return 'failed'
      if (
        [
          'reading',
          'parse',
          'sample',
          'links',
          'checking',
          'layout',
          'running',
          'ready',
          'sending',
        ].includes(previous.state)
      )
        return 'processing'
      return 'used'
    }
    if (record.used === 0) return 'daily_limit'
    return 200
  }
  const page = publicPage(data.url)
  const address = data.email
  if (
    !page ||
    typeof address !== 'string' ||
    address.length > 120 ||
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i.test(address)
  )
    return 400
  const token = await reserve(env, ip, address, page)
  if (!token) return (await full(env.CHECKUP_DB)) ? 'daily_limit' : 429
  const applyUrl = origin + applyPath
  const link = applyUrl + '#confirm=' + token
  await deliver(env, address, 'verify-' + token, {
    subject: '【i-design】確認你的網站自動巡檢申請',
    html: mailLayout({
      label: '網站自動巡檢　／　信箱驗證',
      headline: '請確認這是你的巡檢申請',
      content:
        '<p style="margin:0 0 22px;font-size:16px;line-height:27px">確認後，我們會檢查你填寫的公開網頁，將報告寄到這個信箱。i-design 客服會同步留存一份副本。</p>',
      footer: {
        title: '連結有效 15 分鐘',
        description: '開啟頁面後，按下「確認並開始巡檢」即可。連結只能使用一次。',
        href: link,
        button: '前往確認巡檢',
        helpHtml: `連結過期？<a href="${applyUrl}" style="color:#903615;font-weight:bold;text-decoration:underline">重新申請免費巡檢</a><br>如果你沒有申請，請忽略這封信。未經確認，巡檢不會開始。`,
        note: '請勿轉寄這封驗證信。若連結已過期，請回到巡檢頁重新申請。',
      },
    }),
    text:
      '請在 15 分鐘內開啟連結，按下「確認並開始巡檢」。報告將寄到此信箱，客服會留存副本。若你沒有申請，請忽略此信。\n' +
      link +
      '\n\n連結過期？重新申請免費巡檢　' +
      applyUrl,
  })
  return 200
}
