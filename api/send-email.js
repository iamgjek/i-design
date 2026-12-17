import { sourceName } from '../shared/sources.js'
import { createHash } from 'node:crypto'
import { contactText, validateContact } from '../shared/contact.js'

const maxBytes = 4096
const attempts = new Map()

// Best-effort burst protection per warm function instance.
function rateLimited(ip) {
  const now = Date.now()
  for (const [key, entry] of attempts) {
    if (entry.until <= now) attempts.delete(key)
  }
  if (!attempts.has(ip)) {
    if (attempts.size >= 5000) return true
    attempts.set(ip, { count: 0, until: now + 60000 })
  }
  return ++attempts.get(ip).count > 5
}

async function readBody(req) {
  if (req.body !== undefined) {
    if (Buffer.byteLength(JSON.stringify(req.body)) > maxBytes) return null
    return { data: req.body }
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) return null
    chunks.push(chunk)
  }
  return { data: JSON.parse(Buffer.concat(chunks).toString('utf8')) }
}

export default async function sendEmail(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  const finish = (status) => {
    res.statusCode = status
    res.end(JSON.stringify({ success: status === 200 }))
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return finish(405)
  }
  const headers = req.headers
  if (!/^application\/json(?:\s*;|$)/i.test(headers['content-type'] || '')) return finish(415)
  const scheme = process.env.VERCEL ? 'https' : req.socket.encrypted ? 'https' : 'http'
  if (
    headers.origin !== scheme + '://' + headers.host ||
    (headers['sec-fetch-site'] && headers['sec-fetch-site'] !== 'same-origin')
  )
    return finish(403)
  if (Number(headers['content-length']) > maxBytes) return finish(413)
  let body
  try {
    body = await readBody(req)
  } catch {
    return finish(400)
  }
  if (!body) return finish(413)
  if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) return finish(400)
  const { source, ...fields } = body.data
  const label = source === undefined ? '未指定頁面' : sourceName(source)
  if (!label) return finish(400)
  const { value } = validateContact(fields)
  if (!value) return finish(400)
  const { RESEND_API_KEY: key, RESEND_TO_EMAIL: to, RESEND_FROM_EMAIL: from } = process.env
  if (!key || !to) return finish(503)
  const ip = process.env.VERCEL
    ? headers['x-vercel-forwarded-for'] || headers['x-real-ip']
    : req.socket.remoteAddress
  if (rateLimited(ip)) {
    res.setHeader('Retry-After', '60')
    return finish(429)
  }
  const payload = JSON.stringify({
    from: from || 'i-design <onboarding@resend.dev>',
    to: [to],
    subject: '【i-design】新諮詢｜' + label,
    reply_to: value.reply,
    text: '來源頁面：' + label + '\n\n' + contactText(value),
  })
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'contact/' + createHash('sha256').update(payload).digest('hex'),
      },
      body: payload,
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    })
    if (!response.ok) return finish(response.status === 429 ? 429 : 502)
    const result = await response.json()
    return finish(typeof result?.id === 'string' && result.id ? 200 : 502)
  } catch {
    return finish(502)
  }
}
