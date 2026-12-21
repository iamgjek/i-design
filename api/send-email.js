import { deliverContact, parseContact } from '../shared/contact-mail.js'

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
  const contact = parseContact(body.data)
  if (!contact) return finish(400)
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_TO_EMAIL) return finish(503)
  const ip = process.env.VERCEL
    ? headers['x-vercel-forwarded-for'] || headers['x-real-ip']
    : req.socket.remoteAddress
  if (rateLimited(ip)) {
    res.setHeader('Retry-After', '60')
    return finish(429)
  }
  return finish(await deliverContact(contact, process.env))
}
